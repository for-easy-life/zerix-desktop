/**
 * Shared filesystem path helpers for Zerix user data.
 *
 * @module @foreasylife/zerix-home-paths
 */

import { opendir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

/** Directory name for the default Zerix home under the OS home. */
export const ZERIX_HOME_DIR_NAME = '.zerix'
/** Legacy alias for {@link ZERIX_HOME_DIR_NAME}. */
export const DSH_HOME_DIR_NAME = ZERIX_HOME_DIR_NAME

/** Stable user-facing display form for the default Zerix home. */
export const DEFAULT_ZERIX_HOME_DISPLAY = `~/${ZERIX_HOME_DIR_NAME}`
/** Legacy alias for {@link DEFAULT_ZERIX_HOME_DISPLAY}. */
export const DEFAULT_DSH_HOME_DISPLAY = DEFAULT_ZERIX_HOME_DISPLAY

/** Environment variable that overrides the default Zerix home. */
export const ZERIX_HOME_ENV = 'ZERIX_HOME'
/** Legacy alias for {@link ZERIX_HOME_ENV}. */
export const DSH_HOME_ENV = ZERIX_HOME_ENV

/** Directory name for the default shared agent configuration root under the OS home. */
export const AGENTS_HOME_DIR_NAME = '.agents'

/** Stable user-facing display form for the default shared agent configuration root. */
export const DEFAULT_AGENTS_HOME_DISPLAY = `~/${AGENTS_HOME_DIR_NAME}`

/** Environment variable that overrides the default shared agent configuration root. */
export const ZERIX_AGENTS_HOME_ENV = 'ZERIX_AGENTS_HOME'
/** Legacy alias for {@link ZERIX_AGENTS_HOME_ENV}. */
export const AGENTS_HOME_ENV = ZERIX_AGENTS_HOME_ENV

/**
 * Give a native filesystem watcher one canonical spelling of a path, even
 * when its final components do not exist yet. The deepest existing ancestor
 * is resolved through {@link realpath}; when a suffix is missing, that
 * ancestor is also proved to be an enumerable directory before the suffix is
 * restored. This prevents Windows from treating a regular-file ancestor as
 * ordinary absence, and prevents short-name aliases from being mixed with
 * long paths emitted by the native watcher backend.
 * @param path - Watch target or root, resolved against the current directory.
 * @returns the target with its existing ancestor canonicalized.
 * @throws when ancestor traversal encounters an error other than absence, or
 * the existing ancestor of a missing suffix is not an enumerable directory.
 */
export async function canonicalizeWatchPath(path: string): Promise<string> {
  let current = resolve(path)
  const missing: string[] = []
  while (true) {
    try {
      const canonical = await realpath(current)
      if (missing.length > 0) {
        // A Windows file-as-parent probe reports ENOENT. Opening the resolved
        // ancestor preserves the cross-platform directory requirement.
        const directory = await opendir(canonical)
        await directory.close()
      }
      return join(canonical, ...missing.reverse())
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      const parent = dirname(current)
      /* v8 ignore next -- a filesystem root exists, so traversal resolves before this guard */
      if (parent === current) throw error
      missing.push(basename(current))
      current = parent
    }
  }
}

/**
 * Resolve the default Zerix home using Node's platform path rules.
 * @returns the absolute default harness home path.
 */
export function defaultZerixHome(): string {
  return join(homedir(), ZERIX_HOME_DIR_NAME)
}
/** Legacy alias for {@link defaultZerixHome}. */
export const defaultDshHome = defaultZerixHome

/**
 * Resolve the default shared agent configuration root using Node's platform path rules.
 * @returns the absolute default shared agent configuration root.
 */
export function defaultAgentsHome(): string {
  return join(homedir(), AGENTS_HOME_DIR_NAME)
}

/**
 * Expand supported tilde prefixes against the operating-system home.
 * @param path - configured path that may begin with `~`, `~/`, or `~\`.
 * @returns the expanded path, or the original value when no supported prefix is present.
 */
export function expandHomePath(path: string): string {
  if (path === '~') return homedir()
  if (path.startsWith('~/') || path.startsWith('~\\')) return join(homedir(), path.slice(2))
  return path
}

/**
 * Resolve one user-data root from an explicit path, an environment override, and a default.
 * @param configured - explicit path, which has highest precedence.
 * @param env - environment mapping to read.
 * @param envName - environment variable that overrides the default.
 * @param fallback - default root, used when neither the explicit path nor the environment provides one.
 * @param legacyEnvName - optional legacy environment variable checked when envName is unset.
 * @returns the normalized absolute root.
 */
function resolveRoot(
  configured: string | undefined,
  env: Record<string, string | undefined>,
  envName: string,
  fallback: () => string,
  legacyEnvName?: string,
): string {
  const fromEnv = env[envName] ?? (legacyEnvName !== undefined ? env[legacyEnvName] : undefined)
  const selected = configured ?? (fromEnv !== undefined && fromEnv.trim().length > 0 ? fromEnv : fallback())
  return resolve(expandHomePath(selected))
}

/**
 * Label one resolved user-data root symbolically for user-facing display.
 * @param resolvedRoot - absolute path returned by the matching resolver.
 * @param defaultRoot - absolute default root whose symbolic label applies to a match.
 * @param defaultLabel - symbolic label for the default root.
 * @param envName - environment variable name that labels any other root.
 * @returns the symbolic label.
 */
function rootDisplay(resolvedRoot: string, defaultRoot: string, defaultLabel: string, envName: string): string {
  return resolvedRoot === resolve(defaultRoot) ? defaultLabel : `$${envName}`
}

/**
 * Resolve the single-root Zerix home.
 *
 * Precedence, highest first: an explicit configured path, `$ZERIX_HOME` (or legacy `$DSH_HOME`),
 * then `~/.zerix`. The harness keeps all user data under one root. An empty or
 * whitespace-only variable is treated as unset, so a blank override never
 * resolves the home to the current working directory.
 * @param configured - explicit harness-home override, which has highest precedence.
 * @param env - environment mapping used to read `ZERIX_HOME` or `DSH_HOME`.
 * @returns the normalized absolute harness home path.
 */
export function resolveZerixHome(configured?: string, env: Record<string, string | undefined> = process.env): string {
  return resolveRoot(configured, env, ZERIX_HOME_ENV, defaultZerixHome, 'DSH_HOME')
}
/** Legacy alias for {@link resolveZerixHome}. */
export const resolveDshHome = resolveZerixHome

/**
 * Resolve the shared agent configuration root.
 *
 * Precedence, highest first: an explicit configured path, `$ZERIX_AGENTS_HOME` (or legacy `$DSH_AGENTS_HOME`),
 * then `~/.agents`. The root holds configuration shared with other agent tools,
 * so it stays independent of the Zerix home. An empty or
 * whitespace-only variable is treated as unset, so a blank override
 * never resolves the root to the current working directory.
 * @param configured - explicit shared-root override, which has highest precedence.
 * @param env - environment mapping used to read `ZERIX_AGENTS_HOME` or `DSH_AGENTS_HOME`.
 * @returns the normalized absolute shared agent configuration root.
 */
export function resolveAgentsHome(configured?: string, env: Record<string, string | undefined> = process.env): string {
  return resolveRoot(configured, env, ZERIX_AGENTS_HOME_ENV, defaultAgentsHome, 'DSH_AGENTS_HOME')
}

/**
 * Join path segments onto the resolved Zerix home.
 * @param segments - path segments appended to the Zerix home; an empty list returns the home itself.
 * @returns the normalized absolute joined path.
 */
export function zerixHomePath(...segments: string[]): string {
  return join(resolveZerixHome(), ...segments)
}
/** Legacy alias for {@link zerixHomePath}. */
export const dshHomePath = zerixHomePath

/**
 * Join path segments onto the resolved Zerix home's `cache` directory without creating it; no arguments returns the directory itself.
 * @param optionsOrSegment - explicit home override, or the first path segment; omission uses the default home resolution.
 * @param segments - additional path segments after the first child, if any.
 * @returns the normalized absolute cache path.
 */
export function zerixCachePath(optionsOrSegment: { zerixHome?: string; dshHome?: string } | string = {}, ...segments: string[]): string {
  if (typeof optionsOrSegment === 'string') return zerixHomePath('cache', optionsOrSegment, ...segments)
  const homeOverride = optionsOrSegment.zerixHome ?? optionsOrSegment.dshHome
  return join(resolveZerixHome(homeOverride), 'cache', ...segments)
}
/** Legacy alias for {@link zerixCachePath}. */
export const dshCachePath = zerixCachePath

/**
 * Describe a resolved harness home symbolically for user-facing display.
 *
 * It never returns an absolute machine path: the default home is labelled
 * `~/.zerix`, and any configured home is labelled `$ZERIX_HOME`.
 * @param resolvedHome - the absolute path returned by {@link resolveZerixHome}.
 * @returns `~/.zerix` for the default home, otherwise `$ZERIX_HOME`.
 */
export function zerixHomeDisplay(resolvedHome: string): string {
  return rootDisplay(resolvedHome, defaultZerixHome(), DEFAULT_ZERIX_HOME_DISPLAY, ZERIX_HOME_ENV)
}
/** Legacy alias for {@link zerixHomeDisplay}. */
export const dshHomeDisplay = zerixHomeDisplay

/**
 * Describe a resolved shared agent configuration root symbolically for user-facing display.
 *
 * It never returns an absolute machine path: the default root is labelled
 * `~/.agents`, and any configured root is labelled `$ZERIX_AGENTS_HOME`.
 * @param resolvedHome - the absolute path returned by {@link resolveAgentsHome}.
 * @returns `~/.agents` for the default root, otherwise `$ZERIX_AGENTS_HOME`.
 */
export function agentsHomeDisplay(resolvedHome: string): string {
  return rootDisplay(resolvedHome, defaultAgentsHome(), DEFAULT_AGENTS_HOME_DISPLAY, ZERIX_AGENTS_HOME_ENV)
}
