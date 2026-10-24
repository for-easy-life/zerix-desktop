/** Copy owned by the sidebar terminal feature. */
import type {} from '@foreasylife/zerix-client-ui-slots'

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    sidebarTerminal: keyof typeof en
  }
}

/** English terminal copy (the key-set source of truth). */
export const en = {
  'shortcut.noSession': 'Select a session first',
  recoveryFailed: 'Terminal recovery failed: {message}', retryRecovery: 'Retry terminal recovery',
  shell: 'Choose shell', shellLoading: 'Loading shells…', shellEmpty: 'No shells available', description: 'Run commands in the Session workspace',
  title: 'Terminal', new: 'New terminal', loading: 'Reading terminal environment…', creating: 'Starting…',
  connecting: 'Connecting…', disconnected: 'Disconnected.', reconnect: 'Reconnect',
  readonly: 'This view is read-only.', control: 'Take control',
  closed: 'Terminal closed.', exited: 'Process exited ({code})', failed: 'Terminal error: {message}',
  rename: 'Terminal name', unavailable: 'Unavailable', retry: 'Retry',
  cleanupFailed: 'Terminal “{title}” could not be ended: {message}',
  missingTerminal: 'This terminal no longer exists. Open a new terminal.',
  inputFull: 'The input buffer is full. Reconnect and try again.',
  attachmentEnded: 'The terminal connection ended. Reconnect to continue.',
  invalidOutput: 'The terminal screen could not be received. Reconnect to recover it.',
  terminalLimit: 'The terminal limit has been reached. Close unused terminals and try again. Exited terminals also count toward the limit.',
} satisfies Record<string, string>

/** Indonesian terminal copy, checked complete against the English key set. */
export const id = {
  'shortcut.noSession': 'Pilih sesi terlebih dahulu',
  recoveryFailed: 'Pemulihan terminal gagal: {message}', retryRecovery: 'Coba lagi pemulihan terminal',
  shell: 'Pilih shell', shellLoading: 'Memuat shell…', shellEmpty: 'Tidak ada shell yang tersedia', description: 'Jalankan perintah di ruang kerja sesi',
  title: 'Terminal', new: 'Terminal baru', loading: 'Membaca lingkungan terminal…', creating: 'Memulai…',
  connecting: 'Menghubungkan…', disconnected: 'Terputus.', reconnect: 'Hubungkan kembali',
  readonly: 'Tampilan ini hanya bisa dibaca.', control: 'Ambil alih',
  closed: 'Terminal ditutup.', exited: 'Proses keluar ({code})', failed: 'Kesalahan terminal: {message}',
  rename: 'Nama terminal', unavailable: 'Tidak tersedia', retry: 'Coba lagi',
  cleanupFailed: 'Terminal “{title}” tidak dapat diakhiri: {message}',
  missingTerminal: 'Terminal ini sudah tidak ada. Buka terminal baru.',
  inputFull: 'Penyangga input penuh. Hubungkan kembali dan coba lagi.',
  attachmentEnded: 'Koneksi terminal telah berakhir. Hubungkan kembali untuk melanjutkan.',
  invalidOutput: 'Layar terminal tidak dapat diterima. Hubungkan kembali untuk memulihkannya.',
  terminalLimit: 'Batas terminal telah tercapai. Tutup terminal yang tidak terpakai dan coba lagi. Terminal yang sudah keluar juga dihitung dalam batas.',
} satisfies Record<keyof typeof en, string>
