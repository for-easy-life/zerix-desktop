/** `workflowRun` namespace dictionaries. */

/** Dictionary namespace owned by this plugin. */
export const NS = 'workflowRun'

/** English dictionary (the key-set source of truth). */
export const en = {
  'run.title': '{name}',
  'run.members.one': '{count} member',
  'run.members.other': '{count} members',
  'run.empty': 'No members started',
  'phase.unassigned': 'Unphased',
  'phase.empty': 'Empty phase name',
  'statusCount.running': 'Running {count}',
  'statusCount.completed': 'Completed {count}',
  'statusCount.failed': 'Failed {count}',
  'statusCount.cancelled': 'Cancelled {count}',
  'statusCount.interrupted': 'Interrupted {count}',
  'member.empty': 'Empty member name',
  'member.open': 'Open {name}',
  'status.running': 'Running',
  'status.completed': 'Completed',
  'status.failed': 'Failed',
  'status.cancelled': 'Cancelled',
  'status.interrupted': 'Interrupted',
} satisfies Record<string, string>

/** Indonesian dictionary with the same key set. */
export const id = {
  'run.title': '{name}',
  'run.members.one': '{count} anggota',
  'run.members.other': '{count} anggota',
  'run.empty': 'Belum ada anggota yang dimulai',
  'phase.unassigned': 'Tanpa fase',
  'phase.empty': 'Nama fase kosong',
  'statusCount.running': 'Berjalan {count}',
  'statusCount.completed': 'Selesai {count}',
  'statusCount.failed': 'Gagal {count}',
  'statusCount.cancelled': 'Dibatalkan {count}',
  'statusCount.interrupted': 'Terputus {count}',
  'member.empty': 'Nama anggota kosong',
  'member.open': 'Buka {name}',
  'status.running': 'Berjalan',
  'status.completed': 'Selesai',
  'status.failed': 'Gagal',
  'status.cancelled': 'Dibatalkan',
  'status.interrupted': 'Terputus',
} satisfies Record<WorkflowRunKey, string>

/** Union of this namespace's dictionary keys. */
export type WorkflowRunKey = keyof typeof en
