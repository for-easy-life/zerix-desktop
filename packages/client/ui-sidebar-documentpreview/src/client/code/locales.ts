/** Locale-owned code renderer name and CodeBlock controls. */
import type {} from '@foreasylife/zerix-client-ui-slots'

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Code document implementation name and copy controls. */
    sidebarCodePreview: keyof typeof en
  }
}

/** English dictionary (the key-set source of truth). */
export const en = {
  title: 'Code',
  copy: 'Copy',
  copied: 'Copied',
} satisfies Record<string, string>

/** Indonesian dictionary with the same keys. */
export const id = {
  title: 'Kode',
  copy: 'Salin',
  copied: 'Tersalin',
} satisfies Record<keyof typeof en, string>
