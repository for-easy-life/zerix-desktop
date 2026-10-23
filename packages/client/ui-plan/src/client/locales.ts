/** `plan` namespace dictionaries (the composer plan chip's copy). */

/** English dictionary (the key-set source of truth). */
export const en = {
  'chip.label': 'Plan',
  'preview.title': 'Plan',
  'preview.document': 'Plan · Markdown',
  'preview.action': 'Open',
  'preview.open': 'Open plan in sidebar',
  'preview.full': 'View full plan',
  'preview.openNamed': 'Open plan: {title}',
  'preview.loading': 'Loading plan…',
  'preview.failed': 'Could not load plan',
  'preview.invalidAddress': 'Invalid plan address',
  'preview.historyUnavailable': 'Session history is unavailable',
  'preview.notFound': 'This plan was not found',
  'preview.unavailable': 'Plan preview is unavailable',
  'preview.expired': 'This temporary plan preview has expired. Reopen it from the pending review card.',
  'chip.on.aria': 'Plan mode on, press to turn off',
  'chip.on.title': 'Plan mode on — click to turn off (/plan off)',
  'chip.exitFailed': 'Failed to exit plan mode',
} satisfies Record<string, string>

/** The plan namespace key union. */
export type PlanKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'chip.label': 'Rencana',
  'preview.title': 'Rencana',
  'preview.document': 'Rencana · Markdown',
  'preview.action': 'Buka',
  'preview.open': 'Buka rencana di sidebar',
  'preview.full': 'Lihat rencana lengkap',
  'preview.openNamed': 'Buka rencana: {title}',
  'preview.loading': 'Memuat rencana…',
  'preview.failed': 'Tidak dapat memuat rencana',
  'preview.invalidAddress': 'Alamat rencana tidak valid',
  'preview.historyUnavailable': 'Riwayat sesi tidak tersedia',
  'preview.notFound': 'Rencana ini tidak ditemukan',
  'preview.unavailable': 'Pratinjau rencana tidak tersedia',
  'preview.expired': 'Pratinjau rencana sementara ini sudah kedaluwarsa. Buka kembali dari kartu tinjauan yang tertunda.',
  'chip.on.aria': 'Mode rencana aktif, tekan untuk mematikan',
  'chip.on.title': 'Mode rencana aktif — klik untuk mematikan (/plan off)',
  'chip.exitFailed': 'Gagal keluar dari mode rencana',
} satisfies Record<PlanKey, string>
