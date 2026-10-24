/** Agent Teams Web dictionaries. */

/** Locale namespace owned by the Agent Teams Web UI. */
export const NS = 'agent-team'

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  trigger: 'Tim Agen',
  loading: 'Memuat Tim…',
  unavailable: 'Tim tidak tersedia',
  failure: 'Catatan tim yang tersimpan tidak valid: {message}',
  empty: 'Belum ada tugas bersama. Buat melalui percakapan.',
  roster: 'Anggota',
  tasks: 'Tugas bersama',
  model: 'Model',
  open: 'Buka percakapan anggota',
  current: 'Obrolan saat ini',
  owner: 'Pemilik',
  unowned: 'Tanpa pemilik',
  blockedBy: 'Diblokir oleh',
  writeScopes: 'Cakupan tulis',
  ready: 'Siap',
  blocked: 'Diblokir oleh dependensi',
  'task.expand': 'Tampilkan lebih banyak',
  'task.collapse': 'Tampilkan lebih sedikit',
  'memberStatus.running': 'Berjalan',
  'memberStatus.inactive': 'Tidak aktif',
  'memberStatus.provisioning': 'Menyiapkan',
  'memberStatus.failed': 'Gagal',
  'status.pending': 'Tertunda',
  'status.in_progress': 'Sedang berjalan',
  'status.completed': 'Selesai',
} satisfies Record<TeamKey, string>

/** Agent Teams locale key union. */
export type TeamKey = keyof typeof en

/** English dictionary checked against the Chinese key set. */
export const en = {
  trigger: 'Agent Team',
  loading: 'Loading Team…',
  unavailable: 'Team is unavailable',
  failure: 'Invalid persisted Team record: {message}',
  empty: 'No shared tasks yet. Create them through the conversation.',
  roster: 'Members',
  tasks: 'Shared tasks',
  model: 'Model',
  open: 'Open member conversation',
  current: 'Current chat',
  owner: 'Owner',
  unowned: 'Unowned',
  blockedBy: 'Blocked by',
  writeScopes: 'Write scopes',
  ready: 'Ready',
  blocked: 'Blocked by dependencies',
  'task.expand': 'Show more',
  'task.collapse': 'Show less',
  'memberStatus.running': 'Running',
  'memberStatus.inactive': 'Inactive',
  'memberStatus.provisioning': 'Provisioning',
  'memberStatus.failed': 'Failed',
  'status.pending': 'Pending',
  'status.in_progress': 'In progress',
  'status.completed': 'Completed',
} satisfies Record<string, string>
