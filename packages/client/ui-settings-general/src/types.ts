/** Type-only Electron update declarations shared by the settings UI and Desktop compatibility checks. */

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-changed'
  | 'tasks-unavailable'

/** Public semantic preload fields consumed by the settings row. */
export interface DesktopUpdatePresentation {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
}

/** Optional carrier API; it cannot select artifacts or authorize installation. */
export interface DesktopUpdateBridge {
  status(): Promise<DesktopUpdatePresentation>
  open(): Promise<void>
  subscribe(listener: (state: DesktopUpdatePresentation) => void): () => void
}

/** Shared carrier status for the account row and collapsed sidebar badge. */
export interface DesktopUpdateView {
  readonly presentation?: DesktopUpdatePresentation
  readonly failed: boolean
  readonly opening: boolean
}

/** Optional carrier preference that stops the computer from idle-sleeping while Desktop runs. */
export interface DesktopKeepAwakeBridge {
  enabled(): Promise<boolean>
  /** @returns the state the carrier applied, which may differ from the request. */
  setEnabled(enabled: boolean): Promise<boolean>
}

/** Zerix-only open-at-login state reported by the desktop carrier. */
export interface DesktopStartupView {
  /** False when the platform or build cannot register a login item. */
  readonly supported: boolean
  readonly enabled: boolean
  /** True when the user turned startup off in Windows Settings, which the app cannot undo. */
  readonly blockedByUser: boolean
}

/** Optional carrier preference that opens Zerix when the user signs in to Windows. */
export interface DesktopStartupBridge {
  state(): Promise<DesktopStartupView>
  /** @returns the state read back after the change. */
  setEnabled(enabled: boolean): Promise<DesktopStartupView>
  /** Opens the Windows Startup apps settings page. */
  openSettings(): Promise<void>
}
