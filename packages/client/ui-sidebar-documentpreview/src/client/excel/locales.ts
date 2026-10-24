/** Locale-owned Excel preview controls and parser feedback. */

/** English Excel preview copy (the key-set source of truth). */
export const en = {
  title: 'Spreadsheet', language: 'en', loading: 'Rendering document...',
  invalid: 'This spreadsheet could not be opened. Check its format, contents, or password protection.',
  tooLarge: 'This workbook exceeds the preview size limit.', timeout: 'Opening this workbook timed out. Try a smaller file.',
  encoding: 'This text encoding could not be read. Save the file as UTF-8 or UTF-16 with a BOM and retry.',
  formulaWarning: 'This workbook contains formulas. Displayed results may be missing or inaccurate.',
  unsupportedNotice: 'This preview does not support {features} in this workbook. Open it in a system application for the full experience.',
  charts: 'charts', images: 'images', shapes: 'shapes', conditionalFormatting: 'conditional formatting', featureSeparator: ', ',
  retry: 'Retry',
} satisfies Record<string, string>

/** Excel preview dictionary keys. */
export type ExcelPreviewKey = keyof typeof en

/** Indonesian Excel preview copy. */
export const id = {
  title: 'Spreadsheet', language: 'id', loading: 'Merender dokumen...',
  invalid: 'Spreadsheet ini tidak dapat dibuka. Periksa format, isinya, atau perlindungan kata sandinya.',
  tooLarge: 'Workbook ini melebihi batas ukuran pratinjau.', timeout: 'Membuka workbook ini melewati batas waktu. Coba file yang lebih kecil.',
  encoding: 'Encoding teks ini tidak dapat dibaca. Simpan file sebagai UTF-8 atau UTF-16 dengan BOM, lalu coba lagi.',
  formulaWarning: 'Workbook ini berisi rumus. Hasil yang ditampilkan mungkin hilang atau tidak akurat.',
  unsupportedNotice: 'Pratinjau ini tidak mendukung {features} dalam workbook ini. Buka dengan aplikasi sistem untuk pengalaman lengkap.',
  charts: 'grafik', images: 'gambar', shapes: 'bentuk', conditionalFormatting: 'pemformatan bersyarat', featureSeparator: ', ',
  retry: 'Coba lagi',
} satisfies Record<ExcelPreviewKey, string>

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Excel preview status and third-party locale selection. */
    sidebarExcel: ExcelPreviewKey
  }
}
