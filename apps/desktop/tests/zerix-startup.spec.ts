import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  DesktopStartup, MSIX_STARTUP_TASK_ID, ZERIX_HIDDEN_LAUNCH_ARG, loginItemBackend, powershellStartupTaskRunner,
  storeStartupTaskBackend, type DesktopStartupBackend, type StartupTaskAction,
} from '../src/zerix-startup.ts'

let dir: string
let markerPath: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'zerix-startup-'))
  markerPath = join(dir, 'desktop', 'startup.json')
})
afterEach(() => {
  vi.restoreAllMocks()
  rmSync(dir, { recursive: true, force: true })
})

function fakeBackend(initial: { enabled: boolean; blockedByUser: boolean }) {
  const state = { ...initial }
  return {
    read: vi.fn(async () => ({ ...state })),
    write: vi.fn(async (enabled: boolean) => { state.enabled = enabled }),
  } satisfies DesktopStartupBackend
}

it('reads and writes the login item with the hidden-launch argument', async () => {
  const app = {
    getLoginItemSettings: vi.fn(() => ({ openAtLogin: true }) as Electron.LoginItemSettings),
    setLoginItemSettings: vi.fn(),
  }
  const backend = loginItemBackend(app)
  expect(await backend.read()).toEqual({ enabled: true, blockedByUser: false })
  expect(app.getLoginItemSettings).toHaveBeenCalledWith({ args: [ZERIX_HIDDEN_LAUNCH_ARG] })
  await backend.write(false)
  expect(app.setLoginItemSettings).toHaveBeenCalledWith({ openAtLogin: false, args: [ZERIX_HIDDEN_LAUNCH_ARG] })
})

it.each([
  ['Enabled', true, false],
  ['EnabledByPolicy', true, false],
  ['DisabledByUser', false, true],
  ['Disabled', false, false],
  ['DisabledByPolicy', false, false],
])('maps StartupTask state %s', async (name, enabled, blockedByUser) => {
  const backend = storeStartupTaskBackend(async () => ` ${name}\r\n`)
  expect(await backend.read()).toEqual({ enabled, blockedByUser })
})

it('throws on an unknown StartupTask state', async () => {
  await expect(storeStartupTaskBackend(async () => 'Mystery').read()).rejects.toThrow('unknown StartupTask state')
})

it('runs enable and disable, and does not throw when Windows keeps the task disabled by the user', async () => {
  const run = vi.fn(async (_action: StartupTaskAction) => 'DisabledByUser')
  const backend = storeStartupTaskBackend(run)
  await backend.write(true)
  expect(run).toHaveBeenLastCalledWith('enable')
  await backend.write(false)
  expect(run).toHaveBeenLastCalledWith('disable')
})

it('runs PowerShell with fixed flags, embeds the action and trims stdout', async () => {
  const execFile = vi.fn(async (_file: string, _args: string[]) => ({ stdout: 'Enabled\r\n' }))
  const run = powershellStartupTaskRunner(execFile)
  expect(await run('enable')).toBe('Enabled')
  const [file, args] = execFile.mock.calls[0]!
  expect(file).toBe('powershell.exe')
  expect(args.slice(0, 5)).toEqual(['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand'])
  const script = Buffer.from(args[5]!, 'base64').toString('utf16le')
  expect(script).toContain("$action = 'enable'")
  expect(script).toContain(`GetAsync('${MSIX_STARTUP_TASK_ID}')`)
  expect(script).toContain('ContentType=WindowsRuntime]')
})

it('rejects an action outside the fixed union without spawning PowerShell', async () => {
  const execFile = vi.fn(async () => ({ stdout: '' }))
  const run = powershellStartupTaskRunner(execFile)
  await expect(run("get'; calc; '" as StartupTaskAction)).rejects.toThrow('invalid StartupTask action')
  expect(execFile).not.toHaveBeenCalled()
})

it('reports unsupported state and refuses to set without a backend', async () => {
  const startup = new DesktopStartup({ markerPath, backend: undefined })
  expect(await startup.state()).toEqual({ supported: false, enabled: false, blockedByUser: false })
  await expect(startup.set(true)).rejects.toThrow('not supported')
  await startup.applyDefault()
  expect(existsSync(markerPath)).toBe(false)
})

it('set writes the backend and returns the read-back state', async () => {
  const backend = fakeBackend({ enabled: false, blockedByUser: false })
  const startup = new DesktopStartup({ markerPath, backend })
  expect(await startup.set(true)).toEqual({ supported: true, enabled: true, blockedByUser: false })
  expect(backend.write).toHaveBeenCalledWith(true)
})

it('enables once on first launch and records the marker', async () => {
  const backend = fakeBackend({ enabled: false, blockedByUser: false })
  await new DesktopStartup({ markerPath, backend }).applyDefault()
  expect(backend.write).toHaveBeenCalledWith(true)
  expect(JSON.parse(readFileSync(markerPath, 'utf8'))).toEqual({ defaultApplied: true })
})

it('does not re-enable after the marker exists, so a later user OFF survives', async () => {
  const backend = fakeBackend({ enabled: false, blockedByUser: false })
  const startup = new DesktopStartup({ markerPath, backend })
  await startup.applyDefault()
  await startup.set(false)
  backend.write.mockClear()
  await startup.applyDefault()
  expect(backend.write).not.toHaveBeenCalled()
  expect((await startup.state()).enabled).toBe(false)
})

it('writes the default even when the first read already claims enabled', async () => {
  const backend = {
    read: vi.fn(async () => ({ enabled: true, blockedByUser: false })),
    write: vi.fn(async (_enabled: boolean) => {}),
  }
  await new DesktopStartup({ markerPath, backend }).applyDefault()
  expect(backend.write).toHaveBeenCalledWith(true)
  expect(existsSync(markerPath)).toBe(true)
})

it('leaves no marker and logs when the read-back is still disabled, then retries next launch', async () => {
  const log = vi.fn()
  const backend = {
    read: vi.fn(async () => ({ enabled: false, blockedByUser: false })),
    write: vi.fn(async (_enabled: boolean) => {}),
  }
  const startup = new DesktopStartup({ markerPath, backend, log })
  await startup.applyDefault()
  expect(existsSync(markerPath)).toBe(false)
  expect(log).toHaveBeenCalledWith(expect.stringContaining('will retry'))
  await startup.applyDefault()
  expect(backend.write).toHaveBeenCalledTimes(2)
})

it('does nothing when the marker already exists', async () => {
  const backend = fakeBackend({ enabled: false, blockedByUser: false })
  const startup = new DesktopStartup({ markerPath, backend })
  await startup.applyDefault()
  backend.read.mockClear()
  backend.write.mockClear()
  await startup.applyDefault()
  expect(backend.read).not.toHaveBeenCalled()
  expect(backend.write).not.toHaveBeenCalled()
})

it('does not enable when the user blocked startup, but still records the marker', async () => {
  const backend = fakeBackend({ enabled: false, blockedByUser: true })
  await new DesktopStartup({ markerPath, backend }).applyDefault()
  expect(backend.write).not.toHaveBeenCalled()
  expect(existsSync(markerPath)).toBe(true)
})

it('swallows backend errors at startup and leaves no marker so it retries next launch', async () => {
  const log = vi.fn()
  const backend = { read: vi.fn().mockRejectedValue(new Error('boom')), write: vi.fn() }
  await expect(new DesktopStartup({ markerPath, backend, log }).applyDefault()).resolves.toBeUndefined()
  expect(log).toHaveBeenCalledWith(expect.any(String), expect.any(Error))
  expect(existsSync(markerPath)).toBe(false)
})
