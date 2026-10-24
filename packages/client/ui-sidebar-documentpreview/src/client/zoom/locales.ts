/** Shared zoom copy embedded into renderer-owned dictionaries. */

/** Shared English zoom copy (the key-set source of truth). */
export const zoomEn = {
  zoomControls: 'Zoom controls',
  zoomMenu: 'Choose zoom',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  zoomFitWidth: 'Fit width',
  zoomValue: '{percent}%',
} as const

/** Shared zoom dictionary keys. */
export type ZoomLocaleKey = keyof typeof zoomEn

/** Shared Indonesian zoom copy. */
export const zoomId: Record<ZoomLocaleKey, string> = {
  zoomControls: 'Kontrol zoom',
  zoomMenu: 'Pilih zoom',
  zoomOut: 'Perkecil',
  zoomIn: 'Perbesar',
  zoomFitWidth: 'Sesuaikan lebar',
  zoomValue: '{percent}%',
}
