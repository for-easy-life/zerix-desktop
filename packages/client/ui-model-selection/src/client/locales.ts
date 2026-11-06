/**
 * `model` namespace dictionaries.
 *
 * `trigger.selectAria` intentionally matches `trigger.fallback` but remains a
 * separate key: the visible fallback label and the accessible name of
 * an unset trigger are free to diverge per locale, and folding it into
 * `trigger.aria` would announce the degenerate "Select model, current Select
 * model".
 */

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'provider.account': 'Foreasylife 账号',
  'command.label': '模型',
  'command.description': '选择本会话使用的模型',
  'option.loadError': '目录加载失败：{message}',
  'trigger.fallback': '请选择模型',
  'trigger.loading': '正在加载模型…',
  'trigger.selectAria': '请选择模型',
  'trigger.aria': '选择模型，当前 {model}',
  'trigger.ariaEffort': '选择模型，当前 {model}，推理等级 {effort}',
  'menu.aria': '模型与推理等级',
  'menu.model': '模型',
  'menu.effort': '推理等级',
  'effort.providerDefault': 'Default',
  'status.loading': '正在刷新模型列表…',
  'error.action': '模型操作失败：{message}',
  'error.sessionInUse': '当前会话已被占用，可能是其他正在运行的 Zerix Desktop 实例导致的，请退出其他正在运行的 Zerix Desktop 实例后重试。',
  'action.reload': '重新加载',
  'warning.groupLoad': '{name} 加载失败：{message}',
  'search.placeholder': '搜索模型…',
  'search.clear': '清除搜索',
  'search.empty': '没有匹配的模型。',
  'empty.models': '暂无可用模型',
  'empty.efforts': '当前模型未提供推理等级。',
} satisfies Record<string, string>

/** The model namespace key union. */
export type ModelKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'provider.account': 'Foreasylife Account',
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
  'error.sessionInUse': 'This session is already in use, possibly by another running Zerix Desktop instance. Quit other running Zerix Desktop instances and try again.',
  'action.reload': 'Reload',
  'warning.groupLoad': '{name} failed to load: {message}',
  'search.placeholder': 'Search models…',
  'search.clear': 'Clear search',
  'search.empty': 'No matching models.',
  'empty.models': 'No models available.',
  'empty.efforts': 'This model provides no reasoning effort levels.',
} satisfies Record<ModelKey, string>

/** Indonesian dictionary, checked complete against the zh key set. */
export const id = {
  'provider.account': 'Akun Foreasylife',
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
  'menu.effort': 'Upaya',
  'effort.providerDefault': 'Default',
  'status.loading': 'Menyegarkan daftar model…',
  'error.action': 'Operasi model gagal: {message}',
  'error.sessionInUse': 'Sesi ini sudah digunakan, mungkin oleh instance Zerix Desktop lain yang sedang berjalan. Keluar dari instance Zerix Desktop lainnya lalu coba lagi.',
  'action.reload': 'Muat ulang',
  'warning.groupLoad': '{name} gagal dimuat: {message}',
  'search.placeholder': 'Cari model…',
  'search.clear': 'Hapus pencarian',
  'search.empty': 'Tidak ada model yang cocok.',
  'empty.models': 'Tidak ada model yang tersedia.',
  'empty.efforts': 'Model ini tidak menyediakan tingkat penalaran.',
} satisfies Record<ModelKey, string>
