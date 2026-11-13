/** Zerix-only "open at login" preference for Windows: NSIS login item or MSIX StartupTask, with default-ON applied once. */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { DesktopStartupState } from './ipc.ts'

export type { DesktopStartupState }

/** Argument the login item passes so a launch at sign-in starts hidden in the tray. */
export const ZERIX_HIDDEN_LAUNCH_ARG = '--zerix-hidden'

/** electron-builder 26 `appx.addAutoLaunchExtension` hardcodes this TaskId in the generated manifest. */
export const MSIX_STARTUP_TASK_ID = 'SlackStartup'

/** Platform mechanism that stores the open-at-login registration. */
export interface DesktopStartupBackend {
  read(): Promise<{ enabled: boolean; blockedByUser: boolean }>
  write(enabled: boolean): Promise<void>
}

/**
 * NSIS and other unpackaged-install backend using Electron login items.
 * @param app - Electron `app` login item methods.
 * @returns a backend whose registration passes `ZERIX_HIDDEN_LAUNCH_ARG`.
 */
export function loginItemBackend(
  app: Pick<Electron.App, 'getLoginItemSettings' | 'setLoginItemSettings'>,
): DesktopStartupBackend {
  const args = [ZERIX_HIDDEN_LAUNCH_ARG]
  return {
    read: () => Promise.resolve({ enabled: app.getLoginItemSettings({ args }).openAtLogin, blockedByUser: false }),
    write: (enabled) => {
      app.setLoginItemSettings({ openAtLogin: enabled, args })
      return Promise.resolve()
    },
  }
}

/** Action the PowerShell StartupTask helper can run. */
export type StartupTaskAction = 'get' | 'enable' | 'disable'

const STARTUP_TASK_ACTIONS: readonly StartupTaskAction[] = ['get', 'enable', 'disable']

function parseStartupTaskState(output: string): { enabled: boolean; blockedByUser: boolean } {
  switch (output) {
    case 'Enabled':
    case 'EnabledByPolicy':
      return { enabled: true, blockedByUser: false }
    case 'DisabledByUser':
      return { enabled: false, blockedByUser: true }
    case 'Disabled':
    case 'DisabledByPolicy':
      return { enabled: false, blockedByUser: false }
    default:
      throw new Error(`dsh desktop: unknown StartupTask state "${output}"`)
  }
}

/**
 * MSIX backend driven by the WinRT StartupTask declared in the package manifest.
 * @param run - Runs a StartupTask action and returns the resulting `StartupTaskState` name.
 * @returns a backend; enabling a task the user disabled leaves it reported as `blockedByUser`.
 */
export function storeStartupTaskBackend(run: (action: StartupTaskAction) => Promise<string>): DesktopStartupBackend {
  return {
    read: async () => parseStartupTaskState((await run('get')).trim()),
    write: async (enabled) => {
      // The resulting state is not an error even when Windows keeps the task disabled; read() reports it.
      parseStartupTaskState((await run(enabled ? 'enable' : 'disable')).trim())
    },
  }
}

const STARTUP_TASK_SCRIPT = [
  '$ErrorActionPreference = \'Stop\'',
  'Add-Type -AssemblyName System.Runtime.WindowsRuntime',
  '$null = [Windows.ApplicationModel.StartupTask,Windows.ApplicationModel,ContentType=WindowsRuntime]',
  '$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {'
  + ' $_.Name -eq \'AsTask\' -and $_.GetParameters().Count -eq 1'
  + ' -and $_.GetParameters()[0].ParameterType.Name -eq \'IAsyncOperation`1\' } | Select-Object -First 1',
  'function Await($operation, $type) {'
  + ' $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation)); $task.Wait(-1) | Out-Null; $task.Result }',
  `$task = Await ([Windows.ApplicationModel.StartupTask]::GetAsync('${MSIX_STARTUP_TASK_ID}')) ([Windows.ApplicationModel.StartupTask])`,
  'if ($action -eq \'enable\') {'
  + ' Write-Output (Await $task.RequestEnableAsync() ([Windows.ApplicationModel.StartupTaskState])) }',
  'elseif ($action -eq \'disable\') { $task.Disable(); Write-Output $task.State }',
  'else { Write-Output $task.State }',
].join('\n')

/**
 * Build the StartupTask runner that executes PowerShell with the WinRT `StartupTask` API.
 * It runs inside the package identity because child processes of a packaged app inherit it.
 * Unverified until tested on a real MSIX package.
 * @param execFile - Promisified `child_process.execFile`.
 * @returns a runner returning the trimmed `StartupTaskState` name; it rejects an action outside the union.
 */
export function powershellStartupTaskRunner(
  execFile: (file: string, args: string[]) => Promise<{ stdout: string }>,
): (action: StartupTaskAction) => Promise<string> {
  return async (action) => {
    if (!STARTUP_TASK_ACTIONS.includes(action)) throw new TypeError(`dsh desktop: invalid StartupTask action "${action}"`)
    const script = `$action = '${action}'\n${STARTUP_TASK_SCRIPT}`
    const { stdout } = await execFile('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64'),
    ])
    return stdout.trim()
  }
}

/** Marker file location and platform backend. */
export interface DesktopStartupOptions {
  /** JSON file under Electron userData recording that the default was applied. */
  readonly markerPath: string
  /** Undefined on unsupported platforms and development builds. */
  readonly backend: DesktopStartupBackend | undefined
  /** Receives startup failures and "will retry" notices; defaults to `console.warn`. */
  readonly log?: (message: string, error?: unknown) => void
}

/** Open-at-login preference whose default (ON) is applied once per user profile. */
export class DesktopStartup {
  constructor(private readonly options: DesktopStartupOptions) {}

  /**
   * Enable startup the first time only, so a later user choice survives restarts and updates.
   * Always writes `true` unless the user blocked startup, because the pre-write read is not trusted.
   * The marker is recorded only after a read-back shows startup enabled or blocked by the user;
   * otherwise the next launch retries. Failures are logged and never thrown because this runs at application startup.
   */
  async applyDefault(): Promise<void> {
    const { backend, markerPath } = this.options
    const log = this.options.log ?? ((message: string, error?: unknown) => { console.warn(message, error) })
    if (backend === undefined || existsSync(markerPath)) return
    try {
      if (!(await backend.read()).blockedByUser) await backend.write(true)
      const applied = await backend.read()
      if (!applied.enabled && !applied.blockedByUser) {
        log('dsh desktop: open-at-login default not applied; will retry on next launch')
        return
      }
      mkdirSync(dirname(markerPath), { recursive: true, mode: 0o700 })
      writeFileSync(markerPath, JSON.stringify({ defaultApplied: true }), { mode: 0o600 })
    } catch (error) {
      log('dsh desktop: could not apply the default open-at-login setting', error)
    }
  }

  /** @returns the current startup state; unsupported when there is no backend. */
  async state(): Promise<DesktopStartupState> {
    const { backend } = this.options
    if (backend === undefined) return { supported: false, enabled: false, blockedByUser: false }
    return { supported: true, ...await backend.read() }
  }

  /**
   * @param enabled - Requested state.
   * @returns the state read back after writing.
   * @throws when unsupported or the backend fails.
   */
  async set(enabled: boolean): Promise<DesktopStartupState> {
    const { backend } = this.options
    if (backend === undefined) throw new Error('dsh desktop: open at login is not supported on this platform')
    await backend.write(enabled)
    return this.state()
  }
}
