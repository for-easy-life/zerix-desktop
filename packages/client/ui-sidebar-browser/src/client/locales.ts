/** Locale-owned Browser tab copy. */

/** English dictionary (the key-set source of truth). */
export const en = {
  'type.label': 'Browser',
  'guide.title': 'Browser',
  'guide.description': 'Browse web pages',
  'shortcut.noSession': 'Open a session first',
  'address.placeholder': 'Enter an HTTP(S) address',
  'address.changed': 'URL changed',
  back: 'Back',
  forward: 'Forward',
  reload: 'Reload',
  go: 'Go',
  external: 'Open in system browser',
  'sandbox.disable': 'Disable sandbox restrictions',
  'sandbox.enable': 'Restore sandbox restrictions',
  'sandbox.warning': 'Sandbox restrictions are disabled; the page can navigate the top-level app and use downloads, modal dialogs, and input locks.',
  start: 'Enter an HTTP(S) address to start browsing',
  loading: 'Opening…',
  'restore.previous': 'Previously opened',
  'restore.action': 'Restore page',
  'error.empty': 'Enter an address.',
  'error.invalid': 'That address is invalid or too long.',
  'error.protocol': 'Only HTTP and HTTPS addresses are supported; use Document Preview for local files.',
  'error.credentials': 'Addresses cannot contain a username or password.',
  'error.application-origin': 'The embedded browser cannot open the DSH application itself.',
  'load.failed': 'The page could not load; reload or open it in the system browser.',
  'load.failed.detail': 'Page load failed ({code}): {description}',
  'address.unknown': 'The page navigated; this carrier cannot read its new URL.',
} satisfies Record<string, string>

/** Browser dictionary key union (from the English key set). */
export type SidebarBrowserKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'type.label': 'Browser',
  'guide.title': 'Browser',
  'guide.description': 'Jelajahi halaman web',
  'shortcut.noSession': 'Buka sesi terlebih dahulu',
  'address.placeholder': 'Masukkan alamat HTTP(S)',
  'address.changed': 'URL berubah',
  back: 'Kembali',
  forward: 'Maju',
  reload: 'Muat ulang',
  go: 'Buka',
  external: 'Buka di browser sistem',
  'sandbox.disable': 'Nonaktifkan pembatasan sandbox',
  'sandbox.enable': 'Pulihkan pembatasan sandbox',
  'sandbox.warning': 'Pembatasan sandbox nonaktif; halaman dapat menavigasi aplikasi tingkat atas dan menggunakan unduhan, dialog modal, serta kunci input.',
  start: 'Masukkan alamat HTTP(S) untuk mulai menjelajah',
  loading: 'Membuka…',
  'restore.previous': 'Dibuka sebelumnya',
  'restore.action': 'Pulihkan halaman',
  'error.empty': 'Masukkan alamat.',
  'error.invalid': 'Alamat tersebut tidak valid atau terlalu panjang.',
  'error.protocol': 'Hanya alamat HTTP dan HTTPS yang didukung; gunakan Pratinjau Dokumen untuk berkas lokal.',
  'error.credentials': 'Alamat tidak boleh memuat nama pengguna atau kata sandi.',
  'error.application-origin': 'Browser tertanam tidak dapat membuka aplikasi DSH itu sendiri.',
  'load.failed': 'Halaman tidak dapat dimuat; muat ulang atau buka di browser sistem.',
  'load.failed.detail': 'Pemuatan halaman gagal ({code}): {description}',
  'address.unknown': 'Halaman sudah berpindah; wadah ini tidak dapat membaca URL barunya.',
} satisfies Record<SidebarBrowserKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Sidebar Browser labels, navigation controls, and failures. */
    sidebarBrowser: SidebarBrowserKey
  }
}
