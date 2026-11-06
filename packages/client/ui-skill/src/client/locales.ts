/** `skill` namespace dictionaries for the dedicated tool row. */

/** Dictionary namespace owned by this plugin. */
export const NS = 'skill'

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'row.title': '加载技能',
  'row.running': '正在加载 skill',
  'row.preparing': '准备加载技能',
  'row.failed': 'skill 加载失败',
  'row.stopped': 'skill 加载已中止',
  'row.instructions': '说明',
  'row.inspect': '查看',
  'menu.userOnly': '仅用户',
} satisfies Record<string, string>

/** The skill namespace key union. */
export type SkillKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'row.title': 'Skill',
  'row.running': 'Loading skill',
  'row.preparing': 'Preparing to load a skill',
  'row.failed': 'Skill load failed',
  'row.stopped': 'Skill load stopped',
  'row.instructions': 'Instructions',
  'row.inspect': 'Inspect',
  'menu.userOnly': 'user-only',
} satisfies Record<SkillKey, string>

/** Indonesian dictionary, checked against the Chinese key set. */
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
