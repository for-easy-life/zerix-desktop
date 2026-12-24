/** Zerix: update feed for unsigned Windows NSIS builds, served from the repository's GitHub Pages (ADR 0001). */
import { resolveDesktopUpdateChannel } from '@deepseek-ai/dsh-desktop-publisher/desktop-auto-update-environment.mjs'

/** Environment variable that carries the feed base URL, for example `https://for-easy-life.github.io/zerix-desktop`. */
export const ZERIX_UPDATE_BASE_URL_ENV = 'ZERIX_UPDATE_BASE_URL'

/** Feed directory under the base URL; `.github/workflows/zerix-feed.yml` commits `<channel>.yml` here. */
const FEED_PREFIX = 'dsh-desk/feeds/win-x64'

/**
 * Resolve the generic-provider feed an unsigned Windows installer polls.
 * @param {NodeJS.ProcessEnv} env - Packaging environment.
 * @returns {{ channel: 'nightly' | 'stable' | 'develop', publicUrl: string } | undefined} Channel and feed directory URL ending in `/`, or `undefined` for local builds without a base URL (CI always sets one).
 * @throws {Error} When the base URL is not an HTTPS URL without credentials, query, or fragment.
 */
export function resolveZerixWindowsUpdateFeed(env) {
  const value = env[ZERIX_UPDATE_BASE_URL_ENV]?.trim()
  if (!value) return undefined
  let base
  try {
    base = new URL(value)
  }
  catch {
    throw new Error(`desktop auto-update: ${ZERIX_UPDATE_BASE_URL_ENV} must be an absolute HTTPS URL`)
  }
  if (base.protocol !== 'https:' || base.username !== '' || base.password !== '' || base.search !== '' || base.hash !== '') {
    throw new Error(`desktop auto-update: ${ZERIX_UPDATE_BASE_URL_ENV} must be an HTTPS URL without credentials, query, or fragment`)
  }
  const path = base.pathname.replace(/\/+$/u, '')
  return { channel: resolveDesktopUpdateChannel(env), publicUrl: `${base.origin}${path}/${FEED_PREFIX}/` }
}
