/** Locale-owned HTML implementation name and iframe status text. */

/** English HTML-renderer dictionary (the key-set source of truth). */
export const en = {
  title: 'HTML',
  frame: 'HTML document preview',
  loading: 'Rendering document...',
  failed: 'This HTML document could not be previewed.',
} satisfies Record<string, string>

/** HTML renderer dictionary keys. */
export type HtmlPreviewKey = keyof typeof en

/** Indonesian HTML-renderer dictionary with the same keys. */
export const id = {
  title: 'HTML',
  frame: 'Pratinjau dokumen HTML',
  loading: 'Merender dokumen...',
  failed: 'Dokumen HTML ini tidak dapat dipratinjau.',
} satisfies Record<HtmlPreviewKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** HTML preview selection and status text. */
    documentHtml: HtmlPreviewKey
  }
}
