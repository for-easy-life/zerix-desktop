/**
 * `command` namespace dictionaries: the composer menu's section headings,
 * the client face (title, description, claim token) of the built-in Host
 * commands whose catalog descriptors carry English text only, and the
 * popupSelect shell's copy.
 */

/** English dictionary (the key-set source of truth). */
export const en = {
  'section.add': 'Add',
  'section.commands': 'Commands',
  'label.goal': 'Goal',
  'label.plan': 'Plan',
  'label.feedback': 'Feedback',
  'label.compact': 'Compact',
  'label.permission': 'Permission',
  'label.export': 'Export',
  'description.goal': 'Set or view the goal for a long-running task',
  'description.plan': 'Enter or leave plan mode',
  'description.feedback': 'Record feedback about this session',
  'description.compact': 'Compact older conversation history',
  'description.permission': 'Switch the permission preset (sandbox mode + approval policy)',
  'description.export': 'Download this Session log as a ZIP archive',
  'token.goal': 'goal',
  'token.plan': 'plan',
  'token.feedback': 'feedback',
  'token.compact': 'compact',
  'token.permission': 'permission',
  'token.export': 'export',
  'search.placeholder': 'Search…',
  'search.aria': 'Filter options',
  'status.loading': 'Loading options…',
  'status.applying': 'Applying…',
  'status.empty': 'No options',
  'overlay.aria': '/{command} options',
  'listbox.aria': '/{command} matches',
  'notice.attachmentsUnsupported': '/{command} does not accept attachments; remove them first',
} satisfies Record<string, string>

/** The command namespace key union (from the English key set). */
export type CommandKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'section.add': 'Tambah',
  'section.commands': 'Perintah',
  'label.goal': 'Tujuan',
  'label.plan': 'Rencana',
  'label.feedback': 'Umpan balik',
  'label.compact': 'Ringkas',
  'label.permission': 'Izin',
  'label.export': 'Ekspor',
  'description.goal': 'Tetapkan atau lihat tujuan tugas yang berjalan lama',
  'description.plan': 'Masuk atau keluar dari mode rencana',
  'description.feedback': 'Catat umpan balik tentang sesi ini',
  'description.compact': 'Ringkas riwayat percakapan lama',
  'description.permission': 'Ganti prasetel izin (mode sandbox + kebijakan persetujuan)',
  'description.export': 'Unduh log sesi ini sebagai arsip ZIP',
  'token.goal': 'tujuan',
  'token.plan': 'rencana',
  'token.feedback': 'umpan balik',
  'token.compact': 'ringkas',
  'token.permission': 'izin',
  'token.export': 'ekspor',
  'search.placeholder': 'Cari…',
  'search.aria': 'Filter opsi',
  'status.loading': 'Memuat opsi…',
  'status.applying': 'Menerapkan…',
  'status.empty': 'Tidak ada opsi',
  'overlay.aria': 'Opsi /{command}',
  'listbox.aria': 'Kecocokan /{command}',
  'notice.attachmentsUnsupported': '/{command} tidak menerima lampiran; hapus terlebih dahulu',
} satisfies Record<CommandKey, string>
