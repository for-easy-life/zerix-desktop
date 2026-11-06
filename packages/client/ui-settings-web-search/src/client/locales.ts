/** Locale bundles for the web-search provider's settings page. */

import type { SettingsFormLabels } from '@deepseek-ai/dsh-client-ui-primitives'

/** Locale keys the page renders. */
export type WebSearchSettingsLocaleKey =
  | 'title' | 'description'
  | 'apiKey' | 'apiKeyHint' | 'apiKeySet' | 'apiKeyUnset'
  | 'baseUrl' | 'baseUrlHint' | 'searchApiBaseUrl' | 'searchApiBaseUrlHint' | 'maxUses' | 'maxUsesHint' | 'count' | 'countHint'
  | 'overridden' | 'reset' | 'readOnly' | 'unavailable'
  | 'save' | 'saving' | 'saveFailed' | 'invalidNumber' | 'invalidCount'

/** English copy. */
export const en: Record<WebSearchSettingsLocaleKey, string> = {
  title: 'Web search',
  description: 'Set up the Zerix search provider.',
  apiKey: 'API key',
  apiKeyHint: 'Stored outside the settings file. Leave blank to keep the current key.',
  apiKeySet: 'A key is configured.',
  apiKeyUnset: 'No key is configured; only conversations using a Foreasylife Account model can search, through the default endpoint.',
  baseUrl: 'Messages API base URL',
  baseUrlHint: 'Include the API prefix, such as https://api.deepseek.com/anthropic/v1. The provider appends /messages. Leave blank to restore the default.',
  searchApiBaseUrl: 'Search / Fetch API base URL',
  searchApiBaseUrlHint: 'Include the API prefix, such as https://api.deepseek.com/v1/tools. The provider appends /search or /fetch. Leave blank to restore the default.',
  maxUses: 'Max searches per request',
  maxUsesHint: 'How many searches the auxiliary model may run within one Messages request. Applies only to the Messages API.',
  count: 'Results per search',
  countHint: 'Results returned per query: an integer from 1 to 50, default 10. This controls result count, not search calls. web_search keeps no more sources than its own result limit.',
  overridden: 'Overridden',
  reset: 'Reset to default',
  readOnly: 'This deployment stores settings read-only.',
  unavailable: 'This plugin is not loaded, so it cannot be configured right now.',
  save: 'Save',
  saving: 'Saving…',
  saveFailed: 'The deployment did not accept these values; they were left for you to correct.',
  invalidNumber: 'Enter a number, or leave blank to use the default.',
  invalidCount: 'Enter an integer from 1 to 50, or leave blank to use the default.',
}

/** Indonesian copy. */
export const id: Record<WebSearchSettingsLocaleKey, string> = {
  title: 'Pencarian web',
  description: 'Atur penyedia pencarian Zerix.',
  apiKey: 'API key',
  apiKeyHint: 'Disimpan di luar file pengaturan. Kosongkan untuk mempertahankan key saat ini.',
  apiKeySet: 'Key sudah dikonfigurasi.',
  apiKeyUnset: 'Belum ada key yang dikonfigurasi; hanya percakapan yang menggunakan model Akun Foreasylife yang dapat mencari, melalui endpoint default.',
  baseUrl: 'URL dasar Messages API',
  baseUrlHint: 'Sertakan awalan API, misalnya https://api.deepseek.com/anthropic/v1. Penyedia menambahkan /messages. Kosongkan untuk memulihkan default.',
  searchApiBaseUrl: 'URL dasar API Search / Fetch',
  searchApiBaseUrlHint: 'Sertakan awalan API, misalnya https://api.deepseek.com/v1/tools. Penyedia menambahkan /search atau /fetch. Kosongkan untuk memulihkan default.',
  maxUses: 'Maksimum pencarian per permintaan',
  maxUsesHint: 'Berapa kali model pendukung boleh mencari dalam satu permintaan Messages. Hanya berlaku untuk Messages API.',
  count: 'Hasil per pencarian',
  countHint: 'Jumlah hasil yang dikembalikan per kueri: bilangan bulat dari 1 sampai 50, default 10. Ini mengatur jumlah hasil, bukan jumlah panggilan pencarian. web_search tidak menyimpan sumber melebihi batas hasilnya sendiri.',
  overridden: 'Ditimpa',
  reset: 'Setel ulang ke default',
  readOnly: 'Deployment ini menyimpan pengaturan secara hanya-baca.',
  unavailable: 'Plugin ini tidak dimuat, sehingga belum dapat dikonfigurasi saat ini.',
  save: 'Simpan',
  saving: 'Menyimpan…',
  saveFailed: 'Deployment tidak menerima nilai ini; nilai dibiarkan agar Anda dapat memperbaikinya.',
  invalidNumber: 'Masukkan angka, atau kosongkan untuk menggunakan default.',
  invalidCount: 'Masukkan bilangan bulat dari 1 sampai 50, atau kosongkan untuk menggunakan default.',
}

/** Simplified Chinese copy. */
export const zh: Record<WebSearchSettingsLocaleKey, string> = {
  title: '网页搜索',
  description: '设置 Zerix 的搜索提供方。',
  apiKey: 'API Key',
  apiKeyHint: '不写入设置文件。留空表示保持当前密钥。',
  apiKeySet: '已配置密钥。',
  apiKeyUnset: '未配置密钥；仅使用 Foreasylife 账号模型的对话可以通过默认接口地址搜索。',
  baseUrl: 'Messages API 基础地址',
  baseUrlHint: '填写含 API 前缀的地址，例如 https://api.deepseek.com/anthropic/v1；程序追加 /messages，留空恢复默认。',
  searchApiBaseUrl: 'Search / Fetch API 基础地址',
  searchApiBaseUrlHint: '填写含 API 前缀的地址，例如 https://api.deepseek.com/v1/tools；程序追加 /search 或 /fetch，留空恢复默认。',
  maxUses: '单次请求最多搜索次数',
  maxUsesHint: '辅助模型在一次 Messages 请求内最多可执行的搜索次数，仅适用于 Messages API。',
  count: '每次搜索结果数',
  countHint: '每个查询返回的结果条数，须为 1–50 的整数，默认 10；不控制搜索调用次数。web_search 保留的来源数不超过其自身的结果上限。',
  overridden: '已覆盖',
  reset: '恢复默认',
  readOnly: '本部署的设置为只读。',
  unavailable: '该插件当前未加载，暂时无法配置。',
  save: '保存',
  saving: '保存中…',
  saveFailed: '本部署没有接受这些值，已保留供你修改。',
  invalidNumber: '请填数字；留空表示使用默认值。',
  invalidCount: '请填 1–50 的整数；留空表示使用默认值。',
}

/**
 * The form frame's copy, read from this page's dictionary.
 * @param t - the page's locale reader.
 * @returns the labels the shared settings form renders.
 */
export function formLabels(t: (key: WebSearchSettingsLocaleKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}
