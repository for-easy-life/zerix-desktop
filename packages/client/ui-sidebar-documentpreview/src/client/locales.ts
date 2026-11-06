/**
 * `sidebarDocumentPreview` namespace dictionaries.
 *
 * The failure lines are the point of this file: a preview that cannot show a
 * page has to say which of several different things went wrong, and each one
 * suggests a different next step for the reader.
 */

/** Simplified Chinese dictionary and key-set source of truth. */
export const zh = {
  loading: '文档渲染中...',
  loadMore: '加载更多',
  changed: '文件已更新，当前显示为旧内容',
  reloadNow: '重新载入',
  reload: '重新读取文件',
  autoRefresh: '自动刷新',
  'autoRefresh.enable': '开启自动刷新',
  'autoRefresh.disable': '关闭自动刷新',
  'wrap.enable': '自动换行',
  'wrap.disable': '取消换行',
  'wrap.aria': '自动换行',
  openWith: '打开方式',
  'viewer.text': '纯文本',
  resourceUnavailable: '文件资源服务不可用',
  rendererUnavailable: '预览器 {name} 不可用',
  unsupportedFile: '该格式文件暂时无法预览',
  'error.notFound': '文件不存在，可能已被移动或删除',
  'error.tooLarge': '单页内容超过 {limit} 上限，无法读取',
  'error.notText': '该格式文件暂时无法预览',
  'error.notRegularFile': '该路径不是普通文件，没有可显示的内容',
  'error.unavailable': '读取失败：{message}',
  retry: '重试',
} satisfies Record<string, string>

/** Text-preview dictionary key union. */
export type SidebarDocumentPreviewKey = keyof typeof zh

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
} satisfies Record<SidebarDocumentPreviewKey, string>

/** Indonesian dictionary, checked against the Chinese key set. */
export const id = {
  loading: 'Merender dokumen...',
  loadMore: 'Muat lebih banyak',
  changed: 'File telah berubah, menampilkan konten sebelumnya.',
  reloadNow: 'Muat ulang',
  reload: 'Baca ulang file',
  autoRefresh: 'Segarkan otomatis',
  'autoRefresh.enable': 'Aktifkan segarkan otomatis',
  'autoRefresh.disable': 'Nonaktifkan segarkan otomatis',
  'wrap.enable': 'Aktifkan pembungkusan baris',
  'wrap.disable': 'Nonaktifkan pembungkusan baris',
  'wrap.aria': 'Pembungkusan baris',
  openWith: 'Buka dengan',
  'viewer.text': 'Teks biasa',
  resourceUnavailable: 'Layanan sumber daya file tidak tersedia.',
  rendererUnavailable: 'Pratinjau {name} tidak tersedia.',
  unsupportedFile: 'Pratinjau belum tersedia untuk jenis file ini.',
  'error.notFound': 'File tidak ditemukan. File mungkin telah dipindahkan atau dihapus.',
  'error.tooLarge': 'Halaman ini melebihi batas {limit} dan tidak dapat dibaca.',
  'error.notText': 'Pratinjau belum tersedia untuk jenis file ini.',
  'error.notRegularFile': 'Bukan file biasa, tidak ada yang dapat ditampilkan.',
  'error.unavailable': 'Gagal membaca: {message}',
  retry: 'Coba lagi',
} satisfies Record<SidebarDocumentPreviewKey, string>
