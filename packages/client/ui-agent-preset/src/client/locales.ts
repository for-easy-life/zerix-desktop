/** Locale bundles for the agent-preset hero chip, header label, and management section. */

import { guideEn, guideId, type PresetGuideKey } from './guide-locales.ts'

/** Locale keys these surfaces render. */
export type AgentPresetSettingsKey =
  | PresetGuideKey
  | 'builtInGroup'
  | 'customGroup'
  | 'seatHint'
  | 'headerHint'
  | 'nav'
  | 'sectionIntro'
  | 'setDefault'
  | 'view'
  | 'presetStandardName'
  | 'presetStandardDescription'
  | 'presetPtcName'
  | 'presetPtcDescription'
  | 'presetMinimalName'
  | 'presetMinimalDescription'
  | 'presetCordisName'
  | 'presetCordisDescription'
  | 'inUse'
  | 'noDescription'
  | 'brokenBadge'
  | 'switchRefused'
  | 'standardUnavailable'
  | 'close'
  | 'creatorDraft'
  | 'createPlugin'
  | 'createPluginDescription'
  | 'createPluginChecking'
  | 'createPluginUnavailable'
  | 'createPluginMissing'

/** English copy. */
export const en: Record<AgentPresetSettingsKey, string> = {
  ...guideEn,
  builtInGroup: 'Built-in', customGroup: 'Custom',
  sectionIntro: 'Choose the agent’s tools and how it works. Use Standard mode for everyday tasks, or Creator mode to add capabilities to DSH.',

  seatHint: 'Choose the agent preset for your new task',
  headerHint: 'The agent preset chosen when this task started',
  nav: 'Agent presets',

  setDefault: 'Set as new task default',
  view: 'View configuration',

  presetStandardName: 'Standard mode',
  presetStandardDescription:
    'Work with code, files, and information. Suitable for most tasks, with search, editing, terminal commands, and other tools available as needed.',
  presetPtcName: 'PTC mode',
  presetPtcDescription:
    'Includes all Standard mode capabilities. Better suited to tasks that call tools in batches and then filter, organize, deduplicate, count, or summarize the results.',
  presetMinimalName: 'Minimal mode',
  presetMinimalDescription:
    'The agent uses a terminal and image reading, with context compaction. Useful for testing and comparing its basic performance.',
  presetCordisName: 'Creator mode',
  presetCordisDescription:
    'Customize DSH through conversation. Let the agent write plugins that add features or UI, or combine tools and prompts to create your own mode.',

  inUse: 'New task default',

  noDescription: 'No description.',
  brokenBadge: 'Failed to load',

  switchRefused: 'Could not switch to {name}: {reason}',
  standardUnavailable: 'Standard mode is unavailable. Restore it or choose another available mode.',

  close: 'Close',

  creatorDraft: 'Let the agent help me create a preset',
  createPlugin: 'Let the agent create a plugin',
  createPluginDescription: 'Enter Creator mode and make your own DSH plugin',
  createPluginChecking: 'Checking whether Creator mode is available',
  createPluginUnavailable: 'Temporarily unavailable. Reopen this menu to retry',
  createPluginMissing: 'Creator mode is not included in this configuration',

}

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<AgentPresetSettingsKey, string> = {
  ...guideId,
  builtInGroup: 'Bawaan',
  customGroup: 'Kustom',
  sectionIntro: 'Pilih alat agen dan cara kerjanya. Gunakan mode Standar untuk tugas sehari-hari, atau mode Kreator untuk menambahkan kemampuan pada DSH.',
  seatHint: 'Pilih prasetel agen untuk tugas baru Anda',
  headerHint: 'Prasetel agen yang dipilih saat tugas ini dimulai',
  nav: 'Prasetel agen',
  setDefault: 'Jadikan bawaan tugas baru',
  view: 'Lihat konfigurasi',
  presetStandardName: 'Mode Standar',
  presetStandardDescription: 'Bekerja dengan kode, file, dan informasi. Cocok untuk sebagian besar tugas, dengan pencarian, penyuntingan, perintah terminal, dan alat lainnya sesuai kebutuhan.',
  presetPtcName: 'Mode PTC',
  presetPtcDescription: 'Mencakup semua kemampuan mode Standar. Lebih cocok untuk tugas yang memanggil alat secara batch lalu menyaring, mengatur, menghapus duplikat, menghitung, atau meringkas hasilnya.',
  presetMinimalName: 'Mode Minimal',
  presetMinimalDescription: 'Agen memakai terminal dan pembacaan gambar, dengan kompaksi konteks. Berguna untuk menguji dan membandingkan performa dasarnya.',
  presetCordisName: 'Mode Kreator',
  presetCordisDescription: 'Sesuaikan DSH melalui percakapan. Biarkan agen menulis plugin yang menambahkan fitur atau UI, atau menggabungkan alat dan prompt untuk membuat mode Anda sendiri.',
  inUse: 'Bawaan tugas baru',
  noDescription: 'Tanpa deskripsi.',
  brokenBadge: 'Gagal dimuat',
  switchRefused: 'Tidak dapat beralih ke {name}: {reason}',
  standardUnavailable: 'Mode Standar tidak tersedia. Pulihkan atau pilih mode lain yang tersedia.',
  close: 'Tutup',
  creatorDraft: 'Biar agen membantu saya membuat prasetel',
  createPlugin: 'Biar agen membuat plugin',
  createPluginDescription: 'Masuk ke mode Kreator dan buat plugin DSH Anda sendiri',
  createPluginChecking: 'Memeriksa ketersediaan mode Kreator',
  createPluginUnavailable: 'Sementara tidak tersedia. Buka kembali menu ini untuk mencoba lagi',
  createPluginMissing: 'Mode Kreator tidak disertakan dalam konfigurasi ini',
}

// The resolution itself is the shared fold in `dsh-agent-preset-registry/display`,
// re-exported here so every surface in this plugin reads one path; the
// Settings plugin list inlines the same fold over this plugin's dictionaries.
export { isBuiltInPreset, presetDisplayText } from '@foreasylife/zerix-agent-preset-registry/display'
export type { PresetDisplaySource, PresetDisplayText } from '@foreasylife/zerix-agent-preset-registry/display'
