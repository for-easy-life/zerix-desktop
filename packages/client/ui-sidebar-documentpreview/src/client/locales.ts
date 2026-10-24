/**
 * `sidebarDocumentPreview` namespace dictionaries.
 *
 * The failure lines are the point of this file: a preview that cannot show a
 * page has to say which of several different things went wrong, and each one
 * suggests a different next step for the reader.
 */

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  loading: 'Merender dokumen…',
  loadMore: 'Muat lebih banyak',
  changed: 'File telah berubah, menampilkan isi sebelumnya.',
  reloadNow: 'Muat ulang',
  reload: 'Baca file lagi',
  autoRefresh: 'Segarkan otomatis',
  'autoRefresh.enable': 'Aktifkan penyegaran otomatis',
  'autoRefresh.disable': 'Nonaktifkan penyegaran otomatis',
  'wrap.enable': 'Aktifkan pembungkusan baris',
  'wrap.disable': 'Nonaktifkan pembungkusan baris',
  'wrap.aria': 'Pembungkusan baris',
  openWith: 'Buka dengan',
  'viewer.text': 'Teks biasa',
  resourceUnavailable: 'Layanan sumber file tidak tersedia.',
  rendererUnavailable: 'Pratinjau {name} tidak tersedia.',
  unsupportedFile: 'Pratinjau belum tersedia untuk jenis file ini.',
  'error.notFound': 'File tidak ditemukan. Mungkin telah dipindahkan atau dihapus.',
  'error.tooLarge': 'Halaman ini melebihi batas {limit} dan tidak dapat dibaca.',
  'error.notText': 'Pratinjau belum tersedia untuk jenis file ini.',
  'error.notRegularFile': 'Bukan file biasa, tidak ada yang ditampilkan.',
  'error.unavailable': 'Gagal membaca: {message}',
  retry: 'Coba lagi',
} satisfies Record<SidebarDocumentPreviewKey, string>

/** Text-preview dictionary key union. */
export type SidebarDocumentPreviewKey = keyof typeof en

/** English dictionary, checked against the Chinese key set. */
export const en = {
  loading: 'Rendering document...',
  loadMore: 'Load more',
  changed: 'The file has changed, showing the previous content.',
  reloadNow: 'Reload',
  reload: 'Read the file again',
  autoRefresh: 'Auto refresh',
  'autoRefresh.enable': 'Enable auto refresh',
  'autoRefresh.disable': 'Disable auto refresh',
  'wrap.enable': 'Turn on line wrap',
  'wrap.disable': 'Turn off line wrap',
  'wrap.aria': 'Line wrap',
  openWith: 'Open with',
  'viewer.text': 'Plain text',
  resourceUnavailable: 'The file resource service is unavailable.',
  rendererUnavailable: 'The {name} preview is unavailable.',
  unsupportedFile: 'Preview is not available for this file type yet.',
  'error.notFound': 'File not found. It may have been moved or deleted.',
  'error.tooLarge': 'This page exceeds the {limit} limit and cannot be read.',
  'error.notText': 'Preview is not available for this file type yet.',
  'error.notRegularFile': 'Not a regular file, nothing to display.',
  'error.unavailable': 'Read failed: {message}',
  retry: 'Retry',
} satisfies Record<string, string>
