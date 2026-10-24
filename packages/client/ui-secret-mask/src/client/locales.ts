/** `secretMask` dictionaries for the per-credential reveal control. */

import type {} from '@foreasylife/zerix-client-ui-slots'

/** Dictionary namespace owned by this plugin. */
export const NS = 'secretMask'

/** English dictionary (the key-set source of truth). */
export const en = {
  'secret.reveal': 'Show secret',
  'secret.hide': 'Hide secret',
} satisfies Record<string, string>

/** The secretMask namespace key union. */
export type SecretMaskKey = keyof typeof en

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Accessible names of the control that reveals one masked credential. */
    secretMask: SecretMaskKey
  }
}

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'secret.reveal': 'Tampilkan rahasia',
  'secret.hide': 'Sembunyikan rahasia',
} satisfies Record<SecretMaskKey, string>
