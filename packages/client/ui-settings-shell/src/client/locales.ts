/** Locale bundles for the shell executor's settings page. */

import type { SettingsFormLabels } from '@foreasylife/zerix-client-ui-primitives'

/** Locale keys the page renders. */
export type ShellSettingsLocaleKey =
  | 'title' | 'description'
  | 'timeoutMs' | 'timeoutMsHint' | 'maxOutputBytes' | 'maxOutputBytesHint'
  | 'overridden' | 'reset' | 'readOnly' | 'unavailable'
  | 'save' | 'saving' | 'saveFailed' | 'invalidNumber'

/** English copy. */
export const en: Record<ShellSettingsLocaleKey, string> = {
  title: 'Shell',
  description: 'Limit how long each command may run and how much it may output.',
  timeoutMs: 'Command timeout (ms)',
  timeoutMsHint: 'How long one command may run before it is terminated.',
  maxOutputBytes: 'Output cap per stream (bytes)',
  maxOutputBytesHint: 'Output beyond this spills to a temporary file rather than being lost.',
  overridden: 'Overridden',
  reset: 'Reset to default',
  readOnly: 'This deployment stores settings read-only.',
  unavailable: 'This plugin is not loaded, so it cannot be configured right now.',
  save: 'Save',
  saving: 'Saving…',
  saveFailed: 'The deployment did not accept these values; they were left for you to correct.',
  invalidNumber: 'Enter a number, or leave blank to use the default.',
}

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<ShellSettingsLocaleKey, string> = {
  title: 'Shell',
  description: 'Batasi berapa lama setiap perintah boleh berjalan dan berapa banyak keluarannya.',
  timeoutMs: 'Batas waktu perintah (ms)',
  timeoutMsHint: 'Berapa lama satu perintah boleh berjalan sebelum dihentikan.',
  maxOutputBytes: 'Batas keluaran per aliran (byte)',
  maxOutputBytesHint: 'Keluaran melebihi batas akan ditampung ke file sementara, bukan hilang.',
  overridden: 'Ditimpa',
  reset: 'Kembalikan ke bawaan',
  readOnly: 'Penerapan ini menyimpan pengaturan secara baca-saja.',
  unavailable: 'Plugin ini tidak dimuat, jadi tidak dapat dikonfigurasi saat ini.',
  save: 'Simpan',
  saving: 'Menyimpan…',
  saveFailed: 'Penerapan tidak menerima nilai-nilai ini; nilainya dipertahankan agar Anda dapat memperbaikinya.',
  invalidNumber: 'Masukkan angka, atau kosongkan untuk memakai nilai bawaan.',
}

/**
 * The form frame's copy, read from this page's dictionary.
 * @param t - the page's locale reader.
 * @returns the labels the shared settings form renders.
 */
export function formLabels(t: (key: ShellSettingsLocaleKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}
