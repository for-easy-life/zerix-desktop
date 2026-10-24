/** Office preview copy and Host render configuration guidance. */

/** English Office preview copy (the key-set source of truth). */
export const en = {
  title: 'Office document',
  loading: 'Rendering document...',
  retry: 'Retry',
  viewMissingFonts: 'Missing fonts: {count}. Click to view.',
  missingFontsTitle: 'Missing fonts',
  missingFontsDescription: 'These fonts are unavailable for this preview. Text and layout may differ from the original document.',
  missingFontsCount: 'Fonts: {count}',
  closeDetails: 'Close font details',
  unavailable: 'Office previews are unavailable. Enable the document preview service on the computer running DeepSeek Harness.',
  invalid: 'This Office file cannot be previewed. It may be damaged, password protected, or have the wrong extension.',
  tooLarge: 'The Office file or converted PDF exceeds the preview size limit. Reduce the file size or adjust the preview configuration.',
  failed: 'Office conversion did not produce a usable PDF. Check the file and try again.',
  timeout: 'Office conversion timed out. Try again.',
  busy: 'Office preview is busy. Try again shortly.',
  changed: 'The file changed while being read. Reopen the preview.',
} satisfies Record<string, string>

/** Office preview locale keys. */
export type OfficePreviewKey = keyof typeof en

/** Indonesian translations checked against the English key set. */
export const id = {
  title: 'Dokumen Office',
  loading: 'Merender dokumen...',
  retry: 'Coba lagi',
  viewMissingFonts: 'Font tidak ditemukan: {count}. Klik untuk melihat.',
  missingFontsTitle: 'Font tidak ditemukan',
  missingFontsDescription: 'Font ini tidak tersedia untuk pratinjau ini. Teks dan tata letak mungkin berbeda dari dokumen asli.',
  missingFontsCount: 'Font: {count}',
  closeDetails: 'Tutup detail font',
  unavailable: 'Pratinjau Office tidak tersedia. Aktifkan layanan pratinjau dokumen di komputer yang menjalankan DeepSeek Harness.',
  invalid: 'File Office ini tidak dapat dipratinjau. File mungkin rusak, dilindungi kata sandi, atau ekstensinya tidak sesuai.',
  tooLarge: 'File Office atau PDF hasil konversi melebihi batas ukuran pratinjau. Kurangi ukuran file atau sesuaikan konfigurasi pratinjau.',
  failed: 'Konversi Office tidak menghasilkan PDF yang dapat digunakan. Periksa file lalu coba lagi.',
  timeout: 'Konversi Office melewati batas waktu. Coba lagi.',
  busy: 'Pratinjau Office sedang sibuk. Coba lagi nanti.',
  changed: 'File berubah saat dibaca. Buka ulang pratinjau.',
} satisfies Record<OfficePreviewKey, string>
