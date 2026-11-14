/** Zerix deeplink parsing and the single-slot prompt inbox; contains no Electron imports. */

/** Custom URL scheme registered by Zerix Desktop. */
export const DEEPLINK_SCHEME = 'zerix'

/** Longest accepted deeplink URL in UTF-16 code units; longer URLs are ignored. */
export const DEEPLINK_MAX_URL_LENGTH = 16384

/** Longest accepted prompt in Unicode code points after decoding; longer prompts are rejected, not truncated. */
export const DEEPLINK_MAX_PROMPT_LENGTH = 4000

/** Action requested by a `zerix:` URL. A prompt action never submits anything. */
export type DeeplinkAction = { kind: 'open' } | { kind: 'prompt'; text: string }

// C0 and C1 controls except tab (U+0009) and line feed (U+000A), plus bidi embedding, override, and isolate characters.
const STRIPPED = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g

/**
 * Parse an untrusted URL into a Desktop action.
 * @param url - candidate URL from an OS open-url event or process arguments.
 * @returns the action, or undefined for another scheme, an oversized URL, userinfo, a port, an unknown host, or an unknown path.
 * An empty or over-length prompt degrades to `open`; the over-length case logs a warning without the text.
 */
export function parseDeeplink(url: string): DeeplinkAction | undefined {
  if (url.length > DEEPLINK_MAX_URL_LENGTH) return undefined
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch (_error) {
    // Unparseable input is not a deeplink.
    return undefined
  }
  if (parsed.protocol !== `${DEEPLINK_SCHEME}:`) return undefined
  if (parsed.username !== '' || parsed.password !== '' || parsed.port !== '') return undefined
  if (parsed.pathname !== '' && parsed.pathname !== '/') return undefined
  if (parsed.hostname === 'open') return { kind: 'open' }
  if (parsed.hostname !== 'prompt') return undefined
  const raw = parsed.searchParams.get('text')
  if (raw === null) return { kind: 'open' }
  const text = raw.replace(/\r\n?/g, '\n').replace(STRIPPED, '').trim()
  if (text === '') return { kind: 'open' }
  const surrogatePairs = text.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g)?.length ?? 0
  if (text.length - surrogatePairs > DEEPLINK_MAX_PROMPT_LENGTH) {
    console.warn(`zerix deeplink: prompt rejected; it exceeds ${String(DEEPLINK_MAX_PROMPT_LENGTH)} characters`)
    return { kind: 'open' }
  }
  return { kind: 'prompt', text }
}

/**
 * Find a deeplink among process arguments.
 * @param argv - process or second-instance arguments.
 * @returns the first argument starting with `zerix:` (case-insensitive), if any.
 */
export function findDeeplinkArgument(argv: readonly string[]): string | undefined {
  return argv.find(argument => argument.toLowerCase().startsWith(`${DEEPLINK_SCHEME}:`))
}

/** Holder for at most one prompt awaiting the renderer. */
export interface DeeplinkInbox {
  /** Store a prompt, replacing any pending one. */
  put(text: string): void
  /** @returns the pending prompt and clears it, or undefined. */
  take(): string | undefined
}

/**
 * Create an empty inbox; the latest prompt wins so a stale link is never replayed.
 * @returns the inbox.
 */
export function createDeeplinkInbox(): DeeplinkInbox {
  let pending: string | undefined
  return {
    put(text) { pending = text },
    take() {
      const text = pending
      pending = undefined
      return text
    },
  }
}
