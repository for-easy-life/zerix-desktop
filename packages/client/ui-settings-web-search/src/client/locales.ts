/** Locale bundles for the web-search provider's settings page. */

import type { SettingsFormLabels } from '@foreasylife/zerix-client-ui-primitives'

/** Locale keys the page renders. */
export type WebSearchSettingsLocaleKey =
  | 'title' | 'description' | 'useSearchApi' | 'useSearchApiHint' | 'searchGuide' | 'searchGuideUrl'
  | 'apiKey' | 'apiKeyHint' | 'apiKeySet' | 'apiKeyUnset'
  | 'baseUrl' | 'baseUrlHint' | 'searchApiBaseUrl' | 'searchApiBaseUrlHint' | 'maxUses' | 'maxUsesHint' | 'count' | 'countHint'
  | 'overridden' | 'reset' | 'readOnly' | 'unavailable'
  | 'save' | 'saving' | 'saveFailed' | 'invalidNumber' | 'invalidCount'

/** English copy. */
export const en: Record<WebSearchSettingsLocaleKey, string> = {
  title: 'Web search',
  description: 'Set up the DeepSeek search provider.',
  useSearchApi: 'Use the new Web Search API',
  useSearchApiHint: 'Off by default: search runs through DeepSeek Messages. For the new Web Search API\'s features and pricing, see the ',
  searchGuide: 'Search & Fetch guide',
  searchGuideUrl: 'https://api-docs.deepseek.com/guides/search',
  apiKey: 'API key',
  apiKeyHint: 'Stored outside the settings file. Leave blank to keep the current key.',
  apiKeySet: 'A key is configured.',
  apiKeyUnset: 'No key is configured; only conversations using a DeepSeek Account model can search, through the default endpoint.',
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

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<WebSearchSettingsLocaleKey, string> = {
  title: 'Pencarian web',
  description: 'Atur penyedia pencarian DeepSeek.',
  useSearchApi: 'Gunakan Web Search API baru',
  useSearchApiHint: 'Nonaktif secara bawaan: pencarian berjalan melalui DeepSeek Messages. Untuk fitur dan harga Web Search API baru, lihat ',
  searchGuide: 'panduan Search & Fetch',
  searchGuideUrl: 'https://api-docs.deepseek.com/guides/search',
  apiKey: 'Kunci API',
  apiKeyHint: 'Disimpan di luar file pengaturan. Kosongkan untuk mempertahankan kunci saat ini.',
  apiKeySet: 'Sebuah kunci telah dikonfigurasi.',
  apiKeyUnset: 'Belum ada kunci yang dikonfigurasi; hanya percakapan yang memakai model DeepSeek Account yang dapat mencari, melalui endpoint bawaan.',
  baseUrl: 'URL dasar Messages API',
  baseUrlHint: 'Sertakan prefiks API, seperti https://api.deepseek.com/anthropic/v1. Penyedia akan menambahkan /messages. Kosongkan untuk mengembalikan nilai bawaan.',
  searchApiBaseUrl: 'URL dasar Search / Fetch API',
  searchApiBaseUrlHint: 'Sertakan prefiks API, seperti https://api.deepseek.com/v1/tools. Penyedia akan menambahkan /search atau /fetch. Kosongkan untuk mengembalikan nilai bawaan.',
  maxUses: 'Pencarian maksimum per permintaan',
  maxUsesHint: 'Berapa kali pencarian yang boleh dijalankan model bantu dalam satu permintaan Messages. Hanya berlaku untuk Messages API.',
  count: 'Hasil per pencarian',
  countHint: 'Hasil yang dikembalikan per kueri: bilangan bulat dari 1 sampai 50, bawaan 10. Ini mengatur jumlah hasil, bukan jumlah panggilan pencarian. web_search tidak menyimpan lebih banyak sumber daripada batas hasilnya sendiri.',
  overridden: 'Ditimpa',
  reset: 'Kembalikan ke bawaan',
  readOnly: 'Penerapan ini menyimpan pengaturan secara baca-saja.',
  unavailable: 'Plugin ini tidak dimuat, jadi tidak dapat dikonfigurasi saat ini.',
  save: 'Simpan',
  saving: 'Menyimpan…',
  saveFailed: 'Penerapan tidak menerima nilai-nilai ini; nilainya dipertahankan agar Anda dapat memperbaikinya.',
  invalidNumber: 'Masukkan angka, atau kosongkan untuk memakai nilai bawaan.',
  invalidCount: 'Masukkan bilangan bulat dari 1 sampai 50, atau kosongkan untuk memakai nilai bawaan.',
}

/**
 * The form frame's copy, read from this page's dictionary.
 * @param t - the page's locale reader.
 * @returns the labels the shared settings form renders.
 */
export function formLabels(t: (key: WebSearchSettingsLocaleKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}
