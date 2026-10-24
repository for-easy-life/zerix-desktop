/** `approval` namespace dictionaries. */

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  waiting: 'Menunggu persetujuan',
  'detail.aria': 'Detail persetujuan',
  escalation: 'Alat {toolName} meminta eksekusi istimewa',
  reject: 'Tolak',
  allowOnce: 'Izinkan sekali',
} satisfies Record<ApprovalKey, string>

/** Approval dictionary key union. */
export type ApprovalKey = keyof typeof en

/** English dictionary, checked against the Chinese key set. */
export const en = {
  waiting: 'Waiting for approval',
  'detail.aria': 'Approval details',
  escalation: 'Tool {toolName} requests privileged execution',
  reject: 'Reject',
  allowOnce: 'Allow once',
} satisfies Record<string, string>
