import { zoomEn, zoomId } from '../zoom/locales.ts'

/** Copy owned by the PDF renderer. */

/** English PDF-renderer dictionary (the key-set source of truth). */
export const en = {
  ...zoomEn,
  title: 'PDF',
  pageImage: 'PDF page {page}',
  loading: 'Rendering document...',
  rendering: 'Rendering page…',
  failed: 'Cannot display PDF: {message}',
  password: 'This PDF requires a password; password-protected previews are not supported.',
  workerFailed: 'The PDF rendering process could not continue. Please retry.',
  unsupported: 'PDF preview requires the complete file contents.',
  retry: 'Retry',
} satisfies Record<string, string>

/** PDF translation keys shared by both dictionaries. */
export type PdfLocaleKey = keyof typeof en

/** Indonesian PDF-renderer dictionary. */
export const id = {
  ...zoomId,
  title: 'PDF',
  pageImage: 'Halaman PDF {page}',
  loading: 'Merender dokumen...',
  rendering: 'Merender halaman…',
  failed: 'Tidak dapat menampilkan PDF: {message}',
  password: 'PDF ini memerlukan kata sandi; pratinjau untuk PDF berkata sandi tidak didukung.',
  workerFailed: 'Proses render PDF tidak dapat dilanjutkan. Silakan coba lagi.',
  unsupported: 'Pratinjau PDF memerlukan isi file yang lengkap.',
  retry: 'Coba lagi',
} satisfies Record<PdfLocaleKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** PDF page, loading, and failure messages. */
    sidebarPdf: PdfLocaleKey
  }
}
