/** `sidebar` namespace dictionaries for shell controls and global panels. */

/** English dictionary (the key-set source of truth). */
export const en = {
  'session.new': 'New Session',
  'session.new.label': 'New session',
  'toggle.open': 'Open sidebar',
  'toggle.collapse': 'Collapse sidebar',
  'panels.label': 'Global panels',
} satisfies Record<string, string>

/** The sidebar namespace key union (from the English key set). */
export type SidebarKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'session.new': 'Sesi Baru',
  'session.new.label': 'Sesi baru',
  'toggle.open': 'Buka sidebar',
  'toggle.collapse': 'Tutup sidebar',
  'panels.label': 'Panel global',
} satisfies Record<SidebarKey, string>
