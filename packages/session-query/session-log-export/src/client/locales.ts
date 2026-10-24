/** Locale namespace owned by Session export browser feedback. */
export const NS = 'session-log-download'

/** English Session export strings. */
export const en = {
  'header.more': 'More actions',
  'menu.download': 'Download session log',
  'menu.feedback': 'Feedback',
  'dialog.preparingTitle': 'Exporting Session',
  'dialog.preparingDescription': 'Preparing a ZIP containing this Session, its sub-Sessions, and attachments.',
  'dialog.successTitle': 'Session download started',
  'dialog.successDescription': 'The browser is downloading the Session ZIP.',
  'dialog.errorTitle': 'Session export failed',
  'dialog.close': 'Close',
  'dialog.commandFailed': 'Could not start the Session export.',
} as const

/** Indonesian Session export strings. */
export const id: Record<SessionLogDownloadKey, string> = {
  'header.more': 'Tindakan lainnya',
  'menu.download': 'Unduh log sesi',
  'menu.feedback': 'Umpan balik',
  'dialog.preparingTitle': 'Mengekspor sesi',
  'dialog.preparingDescription': 'Menyiapkan file ZIP berisi sesi ini, sub-sesi, dan lampiran.',
  'dialog.successTitle': 'Unduhan sesi dimulai',
  'dialog.successDescription': 'Browser sedang mengunduh ZIP sesi.',
  'dialog.errorTitle': 'Ekspor sesi gagal',
  'dialog.close': 'Tutup',
  'dialog.commandFailed': 'Tidak dapat memulai ekspor sesi.',
}

/** Stable locale keys consumed by the shared modal. */
export type SessionLogDownloadKey = keyof typeof en
