/**
 * `sidebarFiles` namespace dictionaries, and the namespace's declaration.
 *
 * The failure lines name what the tree could not list, one code each, because a
 * directory that is gone, one outside the workspace, and a path that is not a
 * directory each suggest a different next step.
 *
 * The namespace merge lives with its key set so that any module naming
 * `TranslateNS<'sidebarFiles'>` or `PropsLocale<'sidebarFiles'>` needs only this
 * file, whichever entry a program loads first.
 */
import type {} from '@foreasylife/zerix-client-ui-slots'

declare module '@foreasylife/zerix-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** File-tree type name, guide entry, row states, and failure lines. */
    sidebarFiles: SidebarFilesKey
  }
}

/** English dictionary (the key-set source of truth). */
export const en = {
  'shortcut.noSession': 'Select a session first',
  'type.label': 'Files',
  'guide.title': 'Workspace files',
  'guide.description': 'Browse files in this session\'s workspace',
  loading: 'Reading…',
  empty: 'Empty directory',
  truncated: 'Too many entries, showing only some of them.',
  noWorkspace: 'This session has no workspace directory.',
  reload: 'Reload',
  autoRefresh: 'Auto refresh',
  'autoRefresh.enable': 'Enable auto refresh',
  'autoRefresh.disable': 'Disable auto refresh',
  'entry.other': 'Not a file or a directory, so it cannot be opened.',
  'error.notFound': 'That directory is gone. It may have been moved or deleted.',
  'error.outsideWorkspace': 'That directory is outside the workspace, so the sidebar will not read it.',
  'error.notDirectory': 'That is not a directory.',
  'error.unavailable': 'Read failed: {message}',
} satisfies Record<string, string>

/** Files dictionary key union (from the English key set). */
export type SidebarFilesKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'shortcut.noSession': 'Pilih sesi terlebih dahulu',
  'type.label': 'Berkas',
  'guide.title': 'Berkas ruang kerja',
  'guide.description': 'Jelajahi berkas di ruang kerja sesi ini',
  loading: 'Membaca…',
  empty: 'Direktori kosong',
  truncated: 'Terlalu banyak entri; hanya sebagian yang ditampilkan.',
  noWorkspace: 'Sesi ini tidak memiliki direktori ruang kerja.',
  reload: 'Muat ulang',
  autoRefresh: 'Muat ulang otomatis',
  'autoRefresh.enable': 'Aktifkan muat ulang otomatis',
  'autoRefresh.disable': 'Nonaktifkan muat ulang otomatis',
  'entry.other': 'Ini bukan berkas atau direktori, jadi tidak dapat dibuka.',
  'error.notFound': 'Direktori tersebut sudah tidak ada. Mungkin sudah dipindahkan atau dihapus.',
  'error.outsideWorkspace': 'Direktori tersebut berada di luar ruang kerja, jadi sidebar tidak akan membacanya.',
  'error.notDirectory': 'Itu bukan direktori.',
  'error.unavailable': 'Gagal membaca: {message}',
} satisfies Record<SidebarFilesKey, string>
