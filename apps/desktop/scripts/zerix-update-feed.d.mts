/** Environment variable that carries the feed base URL, for example `https://for-easy-life.github.io/zerix-desktop`. */
export const ZERIX_UPDATE_BASE_URL_ENV: 'ZERIX_UPDATE_BASE_URL'

/**
 * Resolve the generic-provider feed an unsigned Windows installer polls.
 * @param env - Packaging environment.
 * @returns Channel and feed directory URL ending in `/`, or `undefined` for local builds without a base URL.
 */
export function resolveZerixWindowsUpdateFeed(env: NodeJS.ProcessEnv): { channel: 'nightly' | 'stable' | 'develop', publicUrl: string } | undefined
