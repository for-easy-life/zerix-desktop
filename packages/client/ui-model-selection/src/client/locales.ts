/**
 * `model` namespace dictionaries.
 *
 * `trigger.selectAria` intentionally matches `trigger.fallback` but remains a
 * separate key: the visible fallback label and the accessible name of
 * an unset trigger are free to diverge per locale, and folding it into
 * `trigger.aria` would announce the degenerate "Select model, current Select
 * model".
 */
/** English dictionary (the key-set source of truth). */
export const en = {
  'provider.account': 'DeepSeek Account',
  'command.label': 'Model',
  'command.description': 'Select the model for this conversation',
  'option.loadError': 'Catalog failed to load: {message}',
  'trigger.fallback': 'Select model',
  'trigger.loading': 'Loading models…',
  'trigger.selectAria': 'Select model',
  'trigger.aria': 'Select model, current {model}',
  'trigger.ariaEffort': 'Select model, current {model}, reasoning effort {effort}',
  'menu.aria': 'Model and reasoning effort',
  'menu.model': 'Model',
  'menu.effort': 'Effort',
  'effort.providerDefault': 'Default',
  'status.loading': 'Refreshing model list…',
  'error.action': 'Model operation failed: {message}',
  'error.sessionInUse': 'This session is already in use, possibly by another running DSH instance (such as dsh web or the desktop app). Quit other running DSH instances and try again.',
  'action.reload': 'Reload',
  'warning.groupLoad': '{name} failed to load: {message}',
  'search.placeholder': 'Search models…',
  'search.clear': 'Clear search',
  'search.empty': 'No matching models.',
  'empty.models': 'No models available.',
  'empty.efforts': 'This model provides no reasoning effort levels.',
} satisfies Record<string, string>

/** The model namespace key union. */
export type ModelKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'provider.account': 'Akun DeepSeek',
  'command.label': 'Model',
  'command.description': 'Pilih model untuk percakapan ini',
  'option.loadError': 'Katalog gagal dimuat: {message}',
  'trigger.fallback': 'Pilih model',
  'trigger.loading': 'Memuat model…',
  'trigger.selectAria': 'Pilih model',
  'trigger.aria': 'Pilih model, saat ini {model}',
  'trigger.ariaEffort': 'Pilih model, saat ini {model}, tingkat penalaran {effort}',
  'menu.aria': 'Model dan tingkat penalaran',
  'menu.model': 'Model',
  'menu.effort': 'Tingkat penalaran',
  'effort.providerDefault': 'Bawaan',
  'status.loading': 'Memuat ulang daftar model…',
  'error.action': 'Operasi model gagal: {message}',
  'error.sessionInUse': 'Sesi ini sedang digunakan, kemungkinan oleh instance DSH lain yang sedang berjalan (seperti dsh web atau aplikasi desktop). Keluar dari instance DSH lain yang sedang berjalan, lalu coba lagi.',
  'action.reload': 'Muat ulang',
  'warning.groupLoad': '{name} gagal dimuat: {message}',
  'search.placeholder': 'Cari model…',
  'search.clear': 'Bersihkan pencarian',
  'search.empty': 'Tidak ada model yang cocok.',
  'empty.models': 'Tidak ada model yang tersedia.',
  'empty.efforts': 'Model ini tidak menyediakan tingkat penalaran.',
} satisfies Record<ModelKey, string>
