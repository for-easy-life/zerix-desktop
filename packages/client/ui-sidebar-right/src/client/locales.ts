/**
 * `sidebarRight` namespace dictionaries.
 *
 * Everything a user reads in this column is here, including the strings handed
 * to the docking kit — the kit renders no copy of its own, so its whole
 * vocabulary is this package's to own and translate.
 */

/** English dictionary (the key-set source of truth). */
export const en = {
  'command.close': 'Close current page or window',
  'command.refresh': 'Refresh current page',
  'command.noRefresh': 'This page cannot be refreshed',
  'command.toggle': 'Toggle right sidebar',
  'command.fullscreen': 'Toggle panel fullscreen',
  'command.noSession': 'Select a session first',
  'command.noFocus': 'Focus a right sidebar pane first',
  'command.stale': 'The page changed; focus it again',
  'command.collapsed': 'Expand the right sidebar first',
  'command.float': 'This action is unavailable in a floating panel',
  'command.empty': 'Open a page first',
  'command.budget': 'Two panes is the limit',
  'command.width': 'Not enough width to split, widen the sidebar',
  'chrome.expand': 'Open sidebar',
  'chrome.expandAria': 'Open right sidebar',
  'chrome.collapse': 'Collapse sidebar',
  'chrome.collapseAria': 'Collapse right sidebar',
  'chrome.toFullscreen': 'Fullscreen',
  'chrome.exitFullscreen': 'Exit fullscreen',
  'dock.emptyPane': 'Empty pane',
  'dock.splitPane': 'Split',
  'dock.splitPaneDisabled': 'Two panes is the limit',
  'dock.splitPaneNarrow': 'Not enough width to split, widen the sidebar',
  'dock.closeTab': 'Close',
  'dock.addTab': 'New tab',
  'dock.dockFloat': 'Send back to the sidebar',
  'dock.closeFloat': 'Close',
  'dock.drop.center': 'Move here',
  'dock.drop.left': 'Add left split',
  'dock.drop.right': 'Add right split',
  'dock.drop.top': 'Add top split',
  'dock.drop.bottom': 'Add bottom split',
  'tab.guide.title': 'Start',
  'tab.unavailable': 'Nothing here can view this kind of content yet.',
} satisfies Record<string, string>

/** Right-Sidebar dictionary key union (from the English key set). */
export type SidebarRightKey = keyof typeof en

/** Indonesian dictionary, checked complete against the English key set. */
export const id = {
  'command.close': 'Tutup halaman atau jendela saat ini',
  'command.refresh': 'Muat ulang halaman saat ini',
  'command.noRefresh': 'Halaman ini tidak dapat dimuat ulang',
  'command.toggle': 'Buka/tutup sidebar kanan',
  'command.fullscreen': 'Alihkan layar penuh panel',
  'command.noSession': 'Pilih sesi terlebih dahulu',
  'command.noFocus': 'Fokuskan panel sidebar kanan terlebih dahulu',
  'command.stale': 'Halaman telah berubah; fokuskan kembali',
  'command.collapsed': 'Buka sidebar kanan terlebih dahulu',
  'command.float': 'Tindakan ini tidak tersedia di panel mengambang',
  'command.empty': 'Buka halaman terlebih dahulu',
  'command.budget': 'Maksimal dua panel',
  'command.width': 'Lebar tidak cukup untuk membagi; lebarkan sidebar',
  'chrome.expand': 'Buka sidebar',
  'chrome.expandAria': 'Buka sidebar kanan',
  'chrome.collapse': 'Tutup sidebar',
  'chrome.collapseAria': 'Tutup sidebar kanan',
  'chrome.toFullscreen': 'Layar penuh',
  'chrome.exitFullscreen': 'Keluar dari layar penuh',
  'dock.emptyPane': 'Panel kosong',
  'dock.splitPane': 'Bagi',
  'dock.splitPaneDisabled': 'Maksimal dua panel',
  'dock.splitPaneNarrow': 'Lebar tidak cukup untuk membagi; lebarkan sidebar',
  'dock.closeTab': 'Tutup',
  'dock.addTab': 'Tab baru',
  'dock.dockFloat': 'Kembalikan ke sidebar',
  'dock.closeFloat': 'Tutup',
  'dock.drop.center': 'Pindahkan ke sini',
  'dock.drop.left': 'Tambahkan panel kiri',
  'dock.drop.right': 'Tambahkan panel kanan',
  'dock.drop.top': 'Tambahkan panel atas',
  'dock.drop.bottom': 'Tambahkan panel bawah',
  'tab.guide.title': 'Mulai',
  'tab.unavailable': 'Belum ada yang dapat menampilkan jenis konten ini.',
} satisfies Record<SidebarRightKey, string>
