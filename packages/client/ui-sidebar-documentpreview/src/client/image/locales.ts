import { zoomEn, zoomId } from '../zoom/locales.ts'

/** Locale-owned image renderer labels and status text. */

/** English image-renderer dictionary (the key-set source of truth). */
export const en = {
  ...zoomEn,
  title: 'Image',
  preview: 'Image preview: {name}',
  loading: 'Rendering document...',
  failed: 'This image could not be displayed.',
  unsupported: 'Image preview requires the complete file contents.',
} satisfies Record<string, string>

/** Image renderer dictionary keys. */
export type ImagePreviewKey = keyof typeof en

/** Indonesian image-renderer dictionary with the same keys. */
export const id = {
  ...zoomId,
  title: 'Gambar',
  preview: 'Pratinjau gambar: {name}',
  loading: 'Merender dokumen...',
  failed: 'Gambar ini tidak dapat ditampilkan.',
  unsupported: 'Pratinjau gambar memerlukan isi file yang lengkap.',
} satisfies Record<ImagePreviewKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Image preview selection, accessible name, and status text. */
    sidebarImage: ImagePreviewKey
  }
}
