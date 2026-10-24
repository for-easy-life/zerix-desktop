/** `settings.permission` namespace dictionaries (the Permission row's copy). */

/** Locale namespace shared by both current-session permission pickers. */
export const PERMISSION_ACCESS_NS = 'permission.access'

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  title: 'Izin',
  description: 'Pilih mode izin bawaan untuk sesi baru',
  loading: 'Memuat',
  unavailable: 'Tidak tersedia',
  'preset.readOnly': 'Hanya Baca',
  'preset.workspaceWrite': 'Tulis di Ruang Kerja',
  'preset.fullAccess': 'Akses Penuh',
  'confirm.title': 'Aktifkan Akses Penuh?',
  'confirm.description': 'Akses Penuh mengurangi langkah konfirmasi pada sesi baru dan memungkinkan lebih banyak tindakan dijalankan langsung, termasuk operasi sensitif, perubahan file, atau perintah eksternal. Gunakan hanya jika Anda memercayai tugas selanjutnya.',
  'confirm.acknowledge': 'Saya memahami risikonya dan ingin melanjutkan',
  'confirm.cancel': 'Batal',
  'confirm.enable': 'Aktifkan Akses Penuh',
} satisfies Record<PermissionSettingsKey, string>

/** The settings.permission namespace key union. */
export type PermissionSettingsKey = keyof typeof en

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'title': 'Permission',
  'description': 'Choose the default permission mode for new sessions',
  'loading': 'Loading',
  'unavailable': 'Unavailable',
  'preset.readOnly': 'Read Only',
  'preset.workspaceWrite': 'Workspace Write',
  'preset.fullAccess': 'Full access',
  'confirm.title': 'Enable Full access?',
  'confirm.description': 'Full access lets new sessions reduce confirmation steps and perform more actions directly, including sensitive operations, file changes, or external commands. Only use it when you trust subsequent tasks.',
  'confirm.acknowledge': 'I understand the risks and want to continue',
  'confirm.cancel': 'Cancel',
  'confirm.enable': 'Enable Full access',
} satisfies Record<string, string>

/** Indonesian dictionary, checked complete against the English key set. */
export const accessId = {
  mode: 'Mode akses, saat ini: {name}',
  close: 'Tutup',
  'preset.readOnly': 'Hanya Baca',
  'preset.workspaceWrite': 'Tulis di Ruang Kerja',
  'preset.fullAccess': 'Akses Penuh',
  'confirm.title': 'Aktifkan Akses Penuh?',
  'confirm.description': 'Akses Penuh mengurangi langkah konfirmasi dan memungkinkan agen melakukan lebih banyak tindakan langsung, termasuk operasi sensitif, perubahan file, atau perintah eksternal. Gunakan hanya jika Anda memercayai tugas saat ini.',
  'confirm.acknowledge': 'Saya memahami risikonya dan ingin melanjutkan',
  'confirm.cancel': 'Batal',
  'confirm.enable': 'Aktifkan Akses Penuh',
  'auto.label': 'Tinjauan otomatis',
  'auto.badge': 'EXP',
  'auto.description': 'Berjalan tanpa sandbox setelah tinjauan eksperimental oleh model yang sama atas setiap panggilan alat native dan panggilan internal PTC.',
  'auto.confirm.title': 'Aktifkan Tinjauan otomatis (eksperimental)?',
  'auto.confirm.description': 'Tinjauan otomatis berjalan tanpa sandbox. Sebelum setiap panggilan alat native dan panggilan internal PTC, model yang sama dengan agen saat ini meninjau apakah panggilan boleh diizinkan; Anda menyetujui atau menolak setiap panggilan yang ditolaknya. Fitur ini bersifat eksperimental, bisa keliru mengizinkan atau menolak tindakan, dan menggunakan token tambahan.',
  'auto.confirm.acknowledge': 'Saya memahami risiko-risiko ini dan ingin melanjutkan',
  'auto.confirm.enable': 'Aktifkan Tinjauan otomatis',
} satisfies Record<PermissionAccessKey, string>

/** Current-session popup-gate key union. */
export type PermissionAccessKey = keyof typeof accessEn

/** English dictionary for the current-session popup gate. */
export const accessEn = {
  'mode': 'Access mode, current: {name}',
  'close': 'Close',
  'preset.readOnly': 'Read Only',
  'preset.workspaceWrite': 'Workspace Write',
  'preset.fullAccess': 'Full access',
  'confirm.title': 'Enable Full access?',
  'confirm.description': 'Full access reduces confirmation steps and lets the agent perform more actions directly, including sensitive operations, file changes, or external commands. Only use it when you trust the current task.',
  'confirm.acknowledge': 'I understand the risks and want to continue',
  'confirm.cancel': 'Cancel',
  'confirm.enable': 'Enable Full access',
  'auto.label': 'Auto review',
  'auto.badge': 'EXP',
  'auto.description': 'Run without a sandbox after an experimental same-model review of every native tool call and PTC inner call.',
  'auto.confirm.title': 'Enable Auto review (experimental)?',
  'auto.confirm.description': 'Auto review runs without a sandbox. Before every native tool call and PTC inner call, the same model as the current agent reviews whether to allow it; you approve or reject each call it denies. This feature is experimental, can falsely allow or deny actions, and uses additional tokens.',
  'auto.confirm.acknowledge': 'I understand these risks and want to continue',
  'auto.confirm.enable': 'Enable Auto review',
} satisfies Record<string, string>
