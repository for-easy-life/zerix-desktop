/** Markdown implementation labels and primitive chrome. */

/** English labels (the key-set source of truth). */
export const en = {
  'viewer.label': 'Markdown',
  'code.copy': 'Copy',
  'code.copied': 'Copied',
  'footnotes': 'Footnotes',
} satisfies Record<string, string>

/** Markdown namespace keys. */
export type MarkdownPreviewKey = keyof typeof en

/** Indonesian labels, paired with the English key set. */
export const id = {
  'viewer.label': 'Markdown',
  'code.copy': 'Salin',
  'code.copied': 'Tersalin',
  'footnotes': 'Catatan kaki',
} satisfies Record<MarkdownPreviewKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Markdown document renderer and its code/footnote controls. */
    documentMarkdown: MarkdownPreviewKey
  }
}
