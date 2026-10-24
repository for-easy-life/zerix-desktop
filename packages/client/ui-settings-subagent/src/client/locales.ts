/** Locale bundles for the Subagent settings page. */

import type { SettingsFormLabels } from '@foreasylife/zerix-client-ui-primitives'

/** Locale keys the page renders. */
export type SubagentSettingsLocaleKey =
  | 'overridden' | 'reset' | 'readOnly' | 'unavailable'
  | 'save' | 'saving' | 'saveFailed'
  | 'subagentTitle' | 'subagentDescription' | 'subagentLimitsTitle'
  | 'subagentMaxDepth'
  | 'subagentDepthHelpLabel' | 'subagentDepthHelp'
  | 'subagentDepthZero' | 'subagentDepthOne' | 'subagentDepthOverride'
  | 'subagentMaxActive'
  | 'subagentCapacityHelpLabel' | 'subagentCapacityHelp'
  | 'subagentDepthInvalid'
  | 'subagentCapacityInvalid'
  | 'subagentModelSelectionTitle'
  | 'subagentModelSelectionToggle' | 'subagentModelSelectionChoose' | 'subagentModelSelectionAllowed'
  | 'subagentModelSelectionLoading' | 'subagentModelSelectionLoadFailed' | 'subagentModelSelectionRetry'
  | 'subagentModelSelectionPartial' | 'subagentModelSelectionUnavailable'
  | 'subagentModelSelectionUnavailableGroup' | 'subagentModelSelectionEmpty'
  | 'subagentModelSelectionRequired' | 'subagentModelSelectionConflict' | 'subagentModelSelectionOff'

/** English copy. */
export const en: Record<SubagentSettingsLocaleKey, string> = {
  overridden: 'Overridden',
  reset: 'Reset to default',
  readOnly: 'This deployment stores settings read-only.',
  unavailable: 'This plugin is not loaded, so it cannot be configured right now.',
  save: 'Save',
  saving: 'Saving…',
  saveFailed: 'The deployment did not accept these values; they were left for you to correct.',
  subagentTitle: 'Subagent',
  subagentDescription: 'Set Subagent recursion depth, count, and models.',
  subagentLimitsTitle: 'Limits',
  subagentMaxDepth: 'Maximum recursion depth',
  subagentDepthHelpLabel: 'About maximum recursion depth',
  subagentDepthHelp: 'Limits how many levels of Subagents an Agent can create.',
  subagentDepthZero: 'Disable Subagents',
  subagentDepthOne: 'Only the main Agent can create Subagents',
  subagentDepthOverride: 'If a tool defines its own maximum recursion depth, that setting takes precedence.',
  subagentMaxActive: 'Subagent parallelism limit',
  subagentCapacityHelpLabel: 'About the Subagent parallelism limit',
  subagentCapacityHelp: 'Total live Subagents under the same main Agent, across all recursion levels. The main Agent is excluded. New start requests are rejected when the limit is reached.',
  subagentDepthInvalid: 'Enter a whole number of 0 or more.',
  subagentCapacityInvalid: 'Enter a whole number of 1 or more.',
  subagentModelSelectionTitle: 'Model selection',
  subagentModelSelectionToggle: 'Allow agents to choose models for Subagents',
  subagentModelSelectionChoose: 'When enabled, agents can choose a provider, model, and reasoning effort for each Subagent from the authorized models below. Applies only to new sessions.',
  subagentModelSelectionAllowed: 'Models agents may choose',
  subagentModelSelectionLoading: 'Loading models…',
  subagentModelSelectionLoadFailed: 'Models could not be loaded.',
  subagentModelSelectionRetry: 'Retry',
  subagentModelSelectionPartial: 'Some model providers could not be loaded; saved choices remain removable.',
  subagentModelSelectionUnavailable: 'Currently unavailable',
  subagentModelSelectionUnavailableGroup: 'Saved but currently unavailable',
  subagentModelSelectionEmpty: 'No model provider currently advertises a model.',
  subagentModelSelectionRequired: 'Select at least one model before saving.',
  subagentModelSelectionConflict: 'Settings changed elsewhere. Discard your draft and try again.',
  subagentModelSelectionOff: 'Subagents use configured defaults or inherit the parent agent\'s model. Saved model choices are retained.',
}

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<SubagentSettingsLocaleKey, string> = {
  overridden: 'Ditimpa',
  reset: 'Kembalikan ke bawaan',
  readOnly: 'Penerapan ini menyimpan pengaturan secara baca-saja.',
  unavailable: 'Plugin ini tidak dimuat, jadi tidak dapat dikonfigurasi saat ini.',
  save: 'Simpan',
  saving: 'Menyimpan…',
  saveFailed: 'Penerapan tidak menerima nilai-nilai ini; nilainya dipertahankan agar Anda dapat memperbaikinya.',
  subagentTitle: 'Subagen',
  subagentDescription: 'Atur kedalaman rekursi, jumlah, dan model Subagen.',
  subagentLimitsTitle: 'Batas',
  subagentMaxDepth: 'Kedalaman rekursi maksimum',
  subagentDepthHelpLabel: 'Tentang kedalaman rekursi maksimum',
  subagentDepthHelp: 'Membatasi berapa tingkat Subagen yang dapat dibuat oleh sebuah Agen.',
  subagentDepthZero: 'Nonaktifkan Subagen',
  subagentDepthOne: 'Hanya Agen utama yang dapat membuat Subagen',
  subagentDepthOverride: 'Jika sebuah alat menentukan kedalaman rekursi maksimumnya sendiri, pengaturan tersebut yang berlaku.',
  subagentMaxActive: 'Batas paralelisme Subagen',
  subagentCapacityHelpLabel: 'Tentang batas paralelisme Subagen',
  subagentCapacityHelp: 'Total Subagen aktif di bawah Agen utama yang sama, di semua tingkat rekursi. Agen utama tidak dihitung. Permintaan mulai baru ditolak saat batas tercapai.',
  subagentDepthInvalid: 'Masukkan bilangan bulat 0 atau lebih.',
  subagentCapacityInvalid: 'Masukkan bilangan bulat 1 atau lebih.',
  subagentModelSelectionTitle: 'Pemilihan model',
  subagentModelSelectionToggle: 'Izinkan agen memilih model untuk Subagen',
  subagentModelSelectionChoose: 'Saat aktif, agen dapat memilih penyedia, model, dan tingkat penalaran untuk setiap Subagen dari model yang diizinkan di bawah ini. Hanya berlaku untuk sesi baru.',
  subagentModelSelectionAllowed: 'Model yang boleh dipilih agen',
  subagentModelSelectionLoading: 'Memuat model…',
  subagentModelSelectionLoadFailed: 'Model tidak dapat dimuat.',
  subagentModelSelectionRetry: 'Coba lagi',
  subagentModelSelectionPartial: 'Sebagian penyedia model tidak dapat dimuat; pilihan yang tersimpan tetap dapat dihapus.',
  subagentModelSelectionUnavailable: 'Saat ini tidak tersedia',
  subagentModelSelectionUnavailableGroup: 'Tersimpan tetapi saat ini tidak tersedia',
  subagentModelSelectionEmpty: 'Tidak ada penyedia model yang mengiklankan model saat ini.',
  subagentModelSelectionRequired: 'Pilih setidaknya satu model sebelum menyimpan.',
  subagentModelSelectionConflict: 'Pengaturan berubah di tempat lain. Buang draf Anda dan coba lagi.',
  subagentModelSelectionOff: 'Subagen memakai nilai bawaan yang dikonfigurasi atau mewarisi model agen induk. Pilihan model yang tersimpan tetap disimpan.',
}

/**
 * The form frame's copy, read from this page's dictionary.
 * @param t - the page's locale reader.
 * @returns the labels the shared settings form renders.
 */
export function formLabels(t: (key: SubagentSettingsLocaleKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}
