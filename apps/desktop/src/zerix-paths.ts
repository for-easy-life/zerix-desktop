/**
 * Zerix Desktop data locations, kept apart from an upstream DeepSeek Harness installation.
 *
 * Upstream resolves its home from `$DSH_HOME`, falling back to `~/.dsh`, and Electron names
 * userData after the package (`@deepseek-ai/dsh-desktop`). Zerix sets both before anything reads
 * them, so the Desktop main process, the Host it spawns, and the `zerix` CLI launchers share
 * `~/.zrx`. An explicit `DSH_HOME` or `--user-data-dir` (development, tests) still wins.
 */

import { join } from 'node:path'

/** Home directory name; keeps the dot-directory convention of upstream `~/.dsh`. */
export const ZERIX_HOME_DIR_NAME = '.zrx'

/** userData segments under the platform application-data directory. */
export const ZERIX_USER_DATA_SEGMENTS = ['@foreasylife', 'zrx-desktop'] as const

/** The Electron `app` surface the locations are applied through. */
export interface ZerixPathsApp {
  readonly commandLine: { hasSwitch(name: string): boolean }
  getPath(name: 'appData'): string
  setPath(name: 'userData', path: string): void
}

/**
 * Resolve the Zerix home, preferring a nonblank `DSH_HOME` as upstream does.
 * @param env - Process environment.
 * @param home - User home directory.
 * @returns The configured home, otherwise `~/.zrx`.
 */
export function resolveZerixHome(env: NodeJS.ProcessEnv, home: string): string {
  const configured = env.DSH_HOME?.trim()
  return configured === undefined || configured === '' ? join(home, ZERIX_HOME_DIR_NAME) : configured
}

/**
 * Resolve the Zerix userData directory.
 * @param appData - Electron's `appData` path (`%APPDATA%`, `~/Library/Application Support`, `~/.config`).
 * @returns `<appData>/@foreasylife/zrx-desktop`.
 */
export function resolveZerixUserData(appData: string): string {
  return join(appData, ...ZERIX_USER_DATA_SEGMENTS)
}

/**
 * Apply the Zerix locations before any module resolves a path; the Host inherits `DSH_HOME`.
 * @param app - Electron application, before `ready`.
 * @param env - Process environment, updated in place.
 * @param home - User home directory.
 */
export function applyZerixPaths(app: ZerixPathsApp, env: NodeJS.ProcessEnv, home: string): void {
  env.DSH_HOME = resolveZerixHome(env, home)
  if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', resolveZerixUserData(app.getPath('appData')))
}
