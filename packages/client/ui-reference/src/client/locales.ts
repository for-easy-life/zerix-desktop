/** `reference` dictionaries for the unified `@` source and inline file navigation. */

import type {} from '@foreasylife/zerix-client-ui-slots'

/** Dictionary namespace owned by this plugin. */
export const NS = 'reference'

/**
 * English dictionary (the key-set source of truth).
 *
 * The `time.*` bucket words are this namespace's own copy of the session-row
 * vocabulary: locale-owned copy keeps the words per plugin, while the
 * bucketing they name is the one shared {@link relativeTime} in ui-primitives.
 */
export const en = {
  'section.files': 'Files & folders',
  'section.subagents': 'Subagents',
  'section.sessions': 'Sessions',
  'candidate.noCwd': '(no cwd)',
  'crumb.root': 'Workspace',
  'fileOpen.title': 'Couldn’t open file',
  'fileOpen.failed': 'Couldn’t open “{path}”. Try again or close this message.',
  'fileOpen.close': 'Close',
  'fileOpen.retry': 'Retry',
  'time.now': 'now',
  'time.minutes': '{n}min',
  'time.hours': '{n}h',
  'time.days': '{n}d',
  'time.months': '{n}mo',
  'time.years': '{n}y',
} satisfies Record<string, string>

/** The reference namespace key union (from the English key set). */
export type ReferenceKey = keyof typeof en

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Reference menu and per-file navigation feedback. */
    reference: ReferenceKey
  }
}

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'section.files': 'Berkas & folder',
  'section.subagents': 'Subagen',
  'section.sessions': 'Sesi',
  'candidate.noCwd': '(tidak ada cwd)',
  'crumb.root': 'Ruang kerja',
  'fileOpen.title': 'Tidak dapat membuka berkas',
  'fileOpen.failed': 'Tidak dapat membuka “{path}”. Coba lagi atau tutup pesan ini.',
  'fileOpen.close': 'Tutup',
  'fileOpen.retry': 'Coba lagi',
  'time.now': 'baru saja',
  'time.minutes': '{n} menit',
  'time.hours': '{n} jam',
  'time.days': '{n} hari',
  'time.months': '{n} bulan',
  'time.years': '{n} tahun',
} satisfies Record<ReferenceKey, string>
