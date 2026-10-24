/** Localized labels for the NodeJS Inspector bottom panel and command. */

/** English labels (the key-set source of truth). */
export const en = {
  title: 'NodeJS Inspector',
  toggle: 'Toggle NodeJS Inspector',
  close: 'Collapse',
  resize: 'Resize NodeJS Inspector panel',
  frameTitle: 'NodeJS Inspector',
} satisfies Record<string, string>

/** Indonesian labels checked against the English key set. */
export const id: Record<keyof typeof en, string> = {
  title: 'NodeJS Inspector',
  toggle: 'Alihkan NodeJS Inspector',
  close: 'Ciutkan',
  resize: 'Ubah ukuran panel NodeJS Inspector',
  frameTitle: 'NodeJS Inspector',
}

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Shared Inspector frontend copy. */
    inspectorPanel: keyof typeof en
  }
}
