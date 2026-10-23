/** `goal` namespace dictionaries. */

/** English dictionary (the key-set source of truth). */
export const en = {
  'phase.active': 'Ongoing Goal',
  'phase.active.disarmed': 'Inactive Goal',
  'phase.paused': 'Paused Goal',
  'phase.blocked': 'Blocked Goal',
  'objective.aria': 'Goal objective',
  'commandInput.aria': 'Command input',
  'action.save': 'Save goal',
  'action.cancel': 'Cancel edit',
  'action.pause': 'Pause goal',
  'action.resume': 'Resume goal',
  'action.edit': 'Edit goal',
  'action.clear': 'Clear goal',
} satisfies Record<string, string>

/** The goal namespace key union. */
export type GoalKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'phase.active': 'Tujuan aktif',
  'phase.active.disarmed': 'Tujuan nonaktif',
  'phase.paused': 'Tujuan dijeda',
  'phase.blocked': 'Tujuan terhambat',
  'objective.aria': 'Objektif tujuan',
  'commandInput.aria': 'Input perintah',
  'action.save': 'Simpan tujuan',
  'action.cancel': 'Batal mengedit',
  'action.pause': 'Jeda tujuan',
  'action.resume': 'Lanjutkan tujuan',
  'action.edit': 'Ubah tujuan',
  'action.clear': 'Bersihkan tujuan',
} satisfies Record<GoalKey, string>
