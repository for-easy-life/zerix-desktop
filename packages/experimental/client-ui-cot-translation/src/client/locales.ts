/** Locale-owned copy for reasoning translation and its preferences. */
import type { SettingsFormLabels } from '@foreasylife/zerix-client-ui-primitives'

/** Dictionary namespace for this plugin. */
export const NS = 'cotTranslation'

/** English copy and key source. */
export const en = {
  provider: 'Translation service', google: 'Google', bing: 'Bing',
  deepseekAccount: 'DeepSeek Flash — Account (paid)', deepseekOfficial: 'DeepSeek Flash — Official API (paid)',
  providerUnavailableOption: '{provider} — unavailable',
  providerUnavailable: 'This provider is unavailable. Configure your DeepSeek account or Official API provider, or choose an available service.',
  paidNotice: 'Each uncached fragment sends a separate paid DeepSeek Flash request through the selected account or Official API credentials. Reopening reasoning reuses saved results; changing the provider, language, source text, or request settings may send a new paid request.',
  anonymousNotice: 'Bing and Google need no translation login or API key. Their anonymous endpoints may reject or limit requests.', targetLanguage: 'Target language',
  targetLanguageHint: 'auto follows the UI language; language codes such as zh, en, and ja also work.',
  privacy: 'Expanded reasoning is sent to the selected service. It may contain private code or conversation details.',
  translation: 'View translation', original: 'View original', retry: 'Retry', failed: 'Translation failed. Showing the original.',
  translating: 'Translating reasoning', invalidProvider: 'Choose a translation service.', invalidLanguage: 'Enter auto or a language code, such as zh, en, or ja.',
  overridden: 'Overridden', reset: 'Reset to default',
  unavailable: 'Translation preferences are unavailable.', readOnly: 'This deployment stores settings read-only.',
  saveFailed: 'The deployment did not accept these values; they were left for you to correct.', save: 'Save', saving: 'Saving…',
  copy: 'Copy', copied: 'Copied', codeTitle: 'Code block', wrap: 'Wrap lines', unwrap: 'Unwrap lines', footnotes: 'Footnotes',
}

/** Locale dictionary key union. */
export type CotTranslationKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<CotTranslationKey, string> = {
  provider: 'Layanan terjemahan',
  google: 'Google',
  bing: 'Bing',
  deepseekAccount: 'DeepSeek Flash — Akun (berbayar)',
  deepseekOfficial: 'DeepSeek Flash — API Resmi (berbayar)',
  providerUnavailableOption: '{provider} — tidak tersedia',
  providerUnavailable: 'Penyedia ini tidak tersedia. Konfigurasi akun DeepSeek atau penyedia API Resmi Anda, atau pilih layanan yang tersedia.',
  paidNotice: 'Setiap fragmen tanpa cache mengirim permintaan DeepSeek Flash berbayar terpisah melalui kredensial akun atau API Resmi yang dipilih. Membuka kembali penalaran memakai hasil tersimpan; mengubah penyedia, bahasa, teks sumber, atau pengaturan permintaan dapat mengirim permintaan berbayar baru.',
  anonymousNotice: 'Bing dan Google tidak memerlukan login terjemahan atau kunci API. Endpoint anonimnya dapat menolak atau membatasi permintaan.',
  targetLanguage: 'Bahasa target',
  targetLanguageHint: 'auto mengikuti bahasa UI; kode bahasa seperti zh, en, dan ja juga dapat dipakai.',
  privacy: 'Penalaran yang diperluas dikirim ke layanan terpilih. Isinya dapat memuat kode atau detail percakapan pribadi.',
  translation: 'Lihat terjemahan',
  original: 'Lihat asli',
  retry: 'Coba lagi',
  failed: 'Terjemahan gagal. Menampilkan aslinya.',
  translating: 'Menerjemahkan penalaran',
  invalidProvider: 'Pilih layanan terjemahan.',
  invalidLanguage: 'Masukkan auto atau kode bahasa, seperti zh, en, atau ja.',
  overridden: 'Ditimpa',
  reset: 'Kembalikan ke bawaan',
  unavailable: 'Preferensi terjemahan tidak tersedia.',
  readOnly: 'Penerapan ini menyimpan pengaturan secara baca-saja.',
  saveFailed: 'Penerapan tidak menerima nilai-nilai ini; nilainya dipertahankan agar Anda dapat memperbaikinya.',
  save: 'Simpan',
  saving: 'Menyimpan…',
  copy: 'Salin',
  copied: 'Disalin',
  codeTitle: 'Blok kode',
  wrap: 'Bungkus baris',
  unwrap: 'Lepas bungkusan baris',
  footnotes: 'Catatan kaki',
}

/**
 * Read shared form chrome from the plugin dictionary.
 * @param t - current locale reader.
 * @returns localized form labels.
 */
export function formLabels(t: (key: CotTranslationKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}
