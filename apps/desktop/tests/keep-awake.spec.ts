import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DesktopKeepAwake, windowsExecutionStateBlocker } from '../src/keep-awake.ts'

let dir: string
let path: string

function fakeBlocker() {
  let next = 41
  return { start: vi.fn((_type: 'prevent-app-suspension') => ++next), stop: vi.fn((_id: number) => {}) }
}
const stored = (): unknown => JSON.parse(readFileSync(path, 'utf8'))

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'keep-awake-'))
  path = join(dir, 'desktop', 'keep-awake.json')
})
afterEach(() => {
  vi.restoreAllMocks()
  rmSync(dir, { recursive: true, force: true })
})

it('defaults to disabled without a file and starts no blocker', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  expect(keepAwake.enabled()).toBe(false)
  expect(blocker.start).not.toHaveBeenCalled()
})

it('starts one app-suspension blocker when enabled and persists the choice', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  expect(keepAwake.set(true)).toBe(true)
  expect(keepAwake.enabled()).toBe(true)
  expect(blocker.start).toHaveBeenCalledExactlyOnceWith('prevent-app-suspension')
  expect(stored()).toEqual({ enabled: true })
})

it('keeps a single blocker when enabled twice', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  keepAwake.set(true)
  keepAwake.set(true)
  expect(blocker.start).toHaveBeenCalledOnce()
})

it('stops exactly the blocker it started when disabled and persists false', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  keepAwake.set(true)
  expect(keepAwake.set(false)).toBe(false)
  expect(blocker.stop).toHaveBeenCalledExactlyOnceWith(42)
  expect(stored()).toEqual({ enabled: false })
  expect(keepAwake.set(false)).toBe(false)
  expect(blocker.stop).toHaveBeenCalledOnce()
})

it('restores the persisted enabled state at startup', () => {
  mkdirSync(join(dir, 'desktop'))
  writeFileSync(path, '{"enabled":true}')
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  expect(keepAwake.enabled()).toBe(true)
  expect(blocker.start).toHaveBeenCalledExactlyOnceWith('prevent-app-suspension')
})

it.each(['{not json', 'null', '{"enabled":"yes"}', '[]'])('treats invalid content %j as disabled with a warning', (content) => {
  mkdirSync(join(dir, 'desktop'))
  writeFileSync(path, content)
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const blocker = fakeBlocker()
  expect(new DesktopKeepAwake({ path, blocker }).enabled()).toBe(false)
  expect(warn).toHaveBeenCalledOnce()
  expect(blocker.start).not.toHaveBeenCalled()
})

it('treats an unreadable preference as disabled with a warning', () => {
  mkdirSync(path, { recursive: true })
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  expect(new DesktopKeepAwake({ path, blocker: fakeBlocker() }).enabled()).toBe(false)
  expect(warn).toHaveBeenCalledOnce()
})

it('reverts the blocker and rethrows when the write fails', () => {
  mkdirSync(path, { recursive: true })
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  expect(() => keepAwake.set(true)).toThrow()
  expect(keepAwake.enabled()).toBe(false)
  expect(blocker.stop).toHaveBeenCalledExactlyOnceWith(42)
})

it('restores an enabled blocker when persisting disable fails', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  keepAwake.set(true)
  rmSync(path)
  mkdirSync(path)
  expect(() => keepAwake.set(false)).toThrow()
  expect(keepAwake.enabled()).toBe(true)
  expect(blocker.start).toHaveBeenCalledTimes(2)
})

it('releases the blocker on dispose and ignores later changes', () => {
  const blocker = fakeBlocker()
  const keepAwake = new DesktopKeepAwake({ path, blocker })
  keepAwake.set(true)
  keepAwake.dispose()
  expect(blocker.stop).toHaveBeenCalledExactlyOnceWith(42)
  expect(keepAwake.set(true)).toBe(false)
  expect(blocker.start).toHaveBeenCalledOnce()
  keepAwake.dispose()
  expect(blocker.stop).toHaveBeenCalledOnce()
})

function throwingBlocker() {
  return { start: vi.fn((_type: 'prevent-app-suspension'): number => { throw new Error('no blocker') }), stop: vi.fn((_id: number) => {}) }
}

it('sets and clears the Windows execution state with unsigned flags', () => {
  const native = vi.fn((_flags: number) => 0x80000000)
  const blocker = windowsExecutionStateBlocker(native)
  expect(blocker.start('prevent-app-suspension')).toBe(1)
  expect(native).toHaveBeenLastCalledWith(0x80000003)
  blocker.stop(1)
  expect(native).toHaveBeenLastCalledWith(0x80000000)
})

it('throws from the Windows blocker when SetThreadExecutionState fails', () => {
  expect(() => windowsExecutionStateBlocker(() => 0).start('prevent-app-suspension')).toThrow(/SetThreadExecutionState/)
})

it('rethrows a failing blocker start and stays disabled without writing the file', () => {
  const keepAwake = new DesktopKeepAwake({ path, blocker: throwingBlocker() })
  expect(() => keepAwake.set(true)).toThrow('no blocker')
  expect(keepAwake.enabled()).toBe(false)
  expect(existsSync(path)).toBe(false)
})

it('stays disabled with a warning when the blocker fails at startup', () => {
  mkdirSync(join(dir, 'desktop'))
  writeFileSync(path, '{"enabled":true}')
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  expect(new DesktopKeepAwake({ path, blocker: throwingBlocker() }).enabled()).toBe(false)
  expect(warn).toHaveBeenCalledOnce()
})
