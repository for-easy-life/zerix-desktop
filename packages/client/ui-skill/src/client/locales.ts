/** `skill` namespace dictionaries for the dedicated tool row. */

/** Dictionary namespace owned by this plugin. */
export const NS = 'skill'

/** English dictionary (the key-set source of truth). */
export const en = {
  'row.title': 'Skill',
  'row.running': 'Loading skill',
  'row.preparing': 'Preparing to load a skill',
  'row.failed': 'Skill load failed',
  'row.stopped': 'Skill load stopped',
  'row.instructions': 'Instructions',
  'row.inspect': 'Inspect',
  'menu.userOnly': 'user-only',
} satisfies Record<string, string>

/** The skill namespace key union. */
export type SkillKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'row.title': 'Skill',
  'row.running': 'Memuat skill',
  'row.preparing': 'Bersiap memuat skill',
  'row.failed': 'Gagal memuat skill',
  'row.stopped': 'Pemuatan skill dihentikan',
  'row.instructions': 'Instruksi',
  'row.inspect': 'Periksa',
  'menu.userOnly': 'khusus pengguna',
} satisfies Record<SkillKey, string>
