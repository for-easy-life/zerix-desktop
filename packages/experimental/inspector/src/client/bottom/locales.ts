/** Localized labels for the NodeJS Inspector bottom panel and command. */
export const zh = {
  title: 'NodeJS 诊断',
  toggle: '展开或收起 NodeJS 诊断',
  close: '收起',
  resize: '调整 NodeJS 诊断面板高度',
  frameTitle: 'NodeJS 诊断',
}

/** English labels checked against the bottom-panel dictionary. */
export const en: Record<keyof typeof zh, string> = {
  title: 'NodeJS Inspector',
  toggle: 'Toggle NodeJS Inspector',
  close: 'Collapse',
  resize: 'Resize NodeJS Inspector panel',
  frameTitle: 'NodeJS Inspector',
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Shared Inspector frontend copy. */
    inspectorPanel: keyof typeof zh
  }
}

/** Indonesian labels checked against the bottom-panel dictionary. */
export const id: Record<keyof typeof zh, string> = {
  title: 'Inspektur NodeJS',
  toggle: 'Tampilkan atau sembunyikan Inspektur NodeJS',
  close: 'Ciutkan',
  resize: 'Ubah tinggi panel Inspektur NodeJS',
  frameTitle: 'Inspektur NodeJS',
}
