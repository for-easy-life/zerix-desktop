/** `settings.theme` namespace dictionaries (the Appearance and font settings rows' copy). */

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'appearance.title': 'Tampilan',
  'appearance.light': 'Terang',
  'appearance.dark': 'Gelap',
  'appearance.system': 'Ikuti sistem',
  'fontSize.text.title': 'Ukuran font',
  'fontSize.text.description': 'Hanya memengaruhi isi percakapan',
  'fontSize.text.increase': 'Perbesar ukuran font',
  'fontSize.text.decrease': 'Perkecil ukuran font',
  'fontSize.code.title': 'Ukuran font kode',
  'fontSize.code.description': 'Digunakan untuk blok kode, kode dalam baris, dan keluaran alat',
  'fontSize.code.increase': 'Perbesar ukuran font kode',
  'fontSize.code.decrease': 'Perkecil ukuran font kode',
  'fontSize.terminal.title': 'Ukuran font terminal',
  'fontSize.terminal.description': 'Digunakan untuk terminal di bilah samping',
  'fontSize.terminal.increase': 'Perbesar ukuran font terminal',
  'fontSize.terminal.decrease': 'Perkecil ukuran font terminal',
  'fontSize.unit': 'px',
  'fontFamily.text.title': 'Font teks',
  'fontFamily.text.description': 'Digunakan untuk antarmuka dan teks percakapan. Pisahkan font dengan koma; kosongkan untuk font bawaan',
  'fontFamily.code.title': 'Font kode',
  'fontFamily.code.description': 'Digunakan untuk blok kode, kode dalam baris, dan keluaran alat. Pisahkan font dengan koma; kosongkan untuk font bawaan',
  'fontFamily.terminal.title': 'Font terminal',
  'fontFamily.terminal.description': 'Digunakan untuk terminal di bilah samping. Pisahkan font dengan koma; kosongkan untuk font bawaan',
  'fontFamily.placeholder': 'Bawaan',
  'fontSize.more': 'Pengaturan font lainnya',
} satisfies Record<ThemeKey, string>

/** The settings.theme namespace key union. */
export type ThemeKey = keyof typeof en

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'appearance.title': 'Appearance',
  'appearance.light': 'Light',
  'appearance.dark': 'Dark',
  'appearance.system': 'System',
  'fontSize.text.title': 'Font size',
  'fontSize.text.description': 'Only affects conversation content',
  'fontSize.text.increase': 'Increase font size',
  'fontSize.text.decrease': 'Decrease font size',
  'fontSize.code.title': 'Code font size',
  'fontSize.code.description': 'Used for code blocks, inline code, and tool output',
  'fontSize.code.increase': 'Increase code font size',
  'fontSize.code.decrease': 'Decrease code font size',
  'fontSize.terminal.title': 'Terminal font size',
  'fontSize.terminal.description': 'Used for the sidebar terminal',
  'fontSize.terminal.increase': 'Increase terminal font size',
  'fontSize.terminal.decrease': 'Decrease terminal font size',
  'fontSize.unit': 'px',
  'fontFamily.text.title': 'Text font',
  'fontFamily.text.description': 'Used for the interface and conversation text. Separate fonts with commas; leave empty for the default',
  'fontFamily.code.title': 'Code font',
  'fontFamily.code.description': 'Used for code blocks, inline code, and tool output. Separate fonts with commas; leave empty for the default',
  'fontFamily.terminal.title': 'Terminal font',
  'fontFamily.terminal.description': 'Used for the sidebar terminal. Separate fonts with commas; leave empty for the default',
  'fontFamily.placeholder': 'Default',
  'fontSize.more': 'More font settings',
} satisfies Record<string, string>
