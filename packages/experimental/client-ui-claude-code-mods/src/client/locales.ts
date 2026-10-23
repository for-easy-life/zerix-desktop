/** Web dictionaries for the chrome around a mod's band; the mods' own content is theirs. */

/** Locale namespace owned by the mods band. */
export const NS = 'claude-code-mods'

/** English dictionary (the key-set source of truth). */
export const en = {
  band: 'Claude Code mods',
  pressing: 'Working…',
  'press.failed': 'The button failed: {message}',
  'press.stale': 'That button belonged to an earlier drawing; the band has refreshed',
} satisfies Record<string, string>

/** Mods band locale key union. */
export type ModsBandKey = keyof typeof en

/** Indonesian dictionary checked against the English key set. */
export const id = {
  band: 'Mod Claude Code',
  pressing: 'Memproses…',
  'press.failed': 'Tombol gagal: {message}',
  'press.stale': 'Tombol itu berasal dari render sebelumnya; panel sudah disegarkan',
} satisfies Record<ModsBandKey, string>
