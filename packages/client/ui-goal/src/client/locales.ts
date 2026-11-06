/** `goal` namespace dictionaries. */

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'phase.active': '进行中的目标',
  'phase.active.disarmed': '已暂停的目标',
  'phase.paused': '已暂停的目标',
  'phase.blocked': '受阻的目标',
  'objective.aria': '目标内容',
  'commandInput.aria': '指令输入',
  'action.save': '保存目标',
  'action.cancel': '取消编辑',
  'action.pause': '暂停目标',
  'action.resume': '恢复目标',
  'action.edit': '编辑目标',
  'action.clear': '清除目标',
} satisfies Record<string, string>

/** The goal namespace key union. */
export type GoalKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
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
} satisfies Record<GoalKey, string>

/** Indonesian dictionary, checked against the Chinese key set. */
export const id = {
  'phase.active': 'Tujuan yang sedang berjalan',
  'phase.active.disarmed': 'Tujuan nonaktif',
  'phase.paused': 'Tujuan dijeda',
  'phase.blocked': 'Tujuan terhambat',
  'objective.aria': 'Sasaran tujuan',
  'commandInput.aria': 'Input perintah',
  'action.save': 'Simpan tujuan',
  'action.cancel': 'Batalkan pengeditan',
  'action.pause': 'Jeda tujuan',
  'action.resume': 'Lanjutkan tujuan',
  'action.edit': 'Edit tujuan',
  'action.clear': 'Hapus tujuan',
} satisfies Record<GoalKey, string>
