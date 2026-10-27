/** The expert-only Bring-Your-Own-Key gate shared by the main process and preloads. */

const BYOK_FLAGS = ['ZERIX_ENABLE_BYOK', 'ENABLE_BYOK', 'DSH_ENABLE_BYOK'] as const

/**
 * Whether BYOK provider features (API keys, custom and catalog providers) are enabled. Without
 * BYOK a user signs in with a Foreasylife Account only.
 * @param environment - process environment to read; defaults to the current process.
 * @returns true when any BYOK flag is `1` or `true`.
 */
export function desktopByokEnabled(environment: NodeJS.ProcessEnv = process.env): boolean {
  return BYOK_FLAGS.some(name => environment[name] === '1' || environment[name] === 'true')
}
