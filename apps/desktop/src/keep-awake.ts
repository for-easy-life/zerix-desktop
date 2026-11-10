/** Device-local "keep computer awake" preference backed by an Electron power-save blocker. */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Subset of Electron `powerSaveBlocker` used here; `prevent-app-suspension` lets the screen turn off. */
export interface DesktopPowerBlocker {
  start(type: 'prevent-app-suspension'): number
  stop(id: number): void
}

/** Windows `ES_CONTINUOUS`: the execution state persists until it is changed again. */
const ES_CONTINUOUS = 0x80000000
/** Windows `ES_SYSTEM_REQUIRED`: registers a SYSTEM power request, which Modern Standby ends on battery after the sleep timeout. */
const ES_SYSTEM_REQUIRED = 0x00000001
/** Windows `ES_DISPLAY_REQUIRED`: registers a DISPLAY power request, which keeps the screen on and is not ended on battery. */
const ES_DISPLAY_REQUIRED = 0x00000002

/**
 * Blocker backed by Windows `SetThreadExecutionState`, which prevents idle sleep on Modern Standby
 * where Electron's `prevent-app-suspension` does not.
 * It also requests the display, so the screen stays on while the blocker is active.
 * The state belongs to the calling thread, so `start` and `stop` must run on the Electron main thread;
 * Windows clears it when the process exits.
 * @param setThreadExecutionState - Bound native function taking `esFlags` and returning the previous state, or 0 on failure.
 * @returns a blocker whose `start` throws when the native call fails.
 */
export function windowsExecutionStateBlocker(setThreadExecutionState: (flags: number) => number): DesktopPowerBlocker {
  return {
    start() {
      if (setThreadExecutionState((ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED) >>> 0) === 0) {
        throw new Error('desktop keep-awake: SetThreadExecutionState failed')
      }
      return 1
    },
    stop() {
      setThreadExecutionState(ES_CONTINUOUS >>> 0)
    },
  }
}

/**
 * Bind `SetThreadExecutionState` from `kernel32.dll` through koffi.
 * @returns the Windows execution-state blocker.
 */
export async function loadWindowsExecutionStateBlocker(): Promise<DesktopPowerBlocker> {
  const { default: koffi } = await import('koffi')
  const kernel = koffi.load('kernel32.dll')
  const setThreadExecutionState = kernel.func('uint32_t __stdcall SetThreadExecutionState(uint32_t esFlags)') as (flags: number) => number
  return windowsExecutionStateBlocker(setThreadExecutionState)
}

/** Preference file location and the blocker implementation. */
export interface DesktopKeepAwakeOptions {
  /** JSON file under Electron userData; never a Renderer-supplied path. */
  readonly path: string
  readonly blocker: DesktopPowerBlocker
}

/** Persisted preference that holds at most one blocker while enabled. */
export class DesktopKeepAwake {
  private blockerId: number | undefined
  private disposed = false

  /**
   * Read the stored preference and start the blocker when it is enabled.
   * A missing, unreadable, or invalid file means disabled; this constructor does not throw for them.
   * @param options - Preference path and blocker.
   */
  constructor(private readonly options: DesktopKeepAwakeOptions) {
    if (!this.read()) return
    try {
      this.start()
    } catch (error) {
      console.warn('dsh desktop: keep-awake blocker failed to start; keeping the computer free to sleep', error)
    }
  }

  /** @returns whether the system is currently kept awake. */
  enabled(): boolean { return this.blockerId !== undefined }

  /**
   * Apply and persist the preference. A failed write restores the previous state.
   * @param enabled - Requested state.
   * @returns the applied state; after `dispose()` the unchanged current state.
   * @throws when the blocker cannot start or the preference file cannot be written.
   */
  set(enabled: boolean): boolean {
    if (this.disposed || enabled === this.enabled()) return this.enabled()
    if (enabled) this.start() // A throwing blocker leaves the state disabled and the file unwritten.
    else this.stop()
    try {
      mkdirSync(dirname(this.options.path), { recursive: true, mode: 0o700 })
      writeFileSync(this.options.path, JSON.stringify({ enabled }), { mode: 0o600 })
    } catch (error) {
      if (enabled) this.stop()
      else this.start()
      throw error
    }
    return enabled
  }

  /** Release the blocker; later `set()` calls change nothing. */
  dispose(): void {
    this.stop()
    this.disposed = true
  }

  private start(): void {
    this.blockerId ??= this.options.blocker.start('prevent-app-suspension')
  }

  private stop(): void {
    if (this.blockerId === undefined) return
    this.options.blocker.stop(this.blockerId)
    this.blockerId = undefined
  }

  private read(): boolean {
    let text: string
    try {
      text = readFileSync(this.options.path, 'utf8')
    } catch (error) {
      // A missing file is the default; any other read failure also leaves the preference disabled.
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') console.warn('dsh desktop: keep-awake preference unreadable', error)
      return false
    }
    try {
      const value = (JSON.parse(text) as { enabled?: unknown } | null)?.enabled
      if (typeof value === 'boolean') return value
    } catch (error) {
      // Corrupt JSON falls through to the shared invalid-file warning below.
      void error
    }
    console.warn('dsh desktop: keep-awake preference invalid; keeping the computer free to sleep')
    return false
  }
}
