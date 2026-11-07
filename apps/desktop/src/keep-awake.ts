/** Device-local "keep computer awake" preference backed by an Electron power-save blocker. */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Subset of Electron `powerSaveBlocker` used here; `prevent-app-suspension` lets the screen turn off. */
export interface DesktopPowerBlocker {
  start(type: 'prevent-app-suspension'): number
  stop(id: number): void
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
    if (this.read()) this.start()
  }

  /** @returns whether the system is currently kept awake. */
  enabled(): boolean { return this.blockerId !== undefined }

  /**
   * Apply and persist the preference. A failed write restores the previous state.
   * @param enabled - Requested state.
   * @returns the applied state; after `dispose()` the unchanged current state.
   * @throws when the preference file cannot be written.
   */
  set(enabled: boolean): boolean {
    if (this.disposed || enabled === this.enabled()) return this.enabled()
    if (enabled) this.start()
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
