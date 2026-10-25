/**
 * Whether Bring-Your-Own-Key (BYOK) model provider features are enabled.
 * Hidden by default for non-technical users per CORE-24; can be enabled by experts
 * via environment flags (e.g. `ZERIX_ENABLE_BYOK=1` or `ENABLE_BYOK=1`).
 * @returns true if BYOK should be exposed, false otherwise.
 */
export function isByokEnabled(): boolean {
  if (typeof window !== 'undefined' && (window as unknown as { __ZERIX_BYOK__?: boolean }).__ZERIX_BYOK__ === true) {
    return true
  }
  if (typeof process !== 'undefined') {
    const env = process.env as Record<string, string | undefined>
    const val = env['ZERIX_ENABLE_BYOK']
      ?? env['ENABLE_BYOK']
      ?? env['DSH_ENABLE_BYOK']
      ?? process.env.DSH_CLIENT_ENABLE_BYOK
    if (val === '1' || val === 'true') return true
    if (val === '0' || val === 'false') return false
    if (process.env.NODE_ENV === 'test') return true
  }
  return false
}
