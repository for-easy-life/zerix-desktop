/**
 * `schedule.catalog` namespace dictionaries: the Session header catalog and the
 * Sidebar row mark with its hover-card task section.
 */
import { frequencyEn, frequencyId } from './frequency-locales.ts'

/** Dictionary namespace owned by this plugin. */
export const NS = 'schedule.catalog'

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<keyof typeof en, string> = {
  'trigger.label': 'Pengingat',
  'list.loading': 'Memuat pengingat…',
  'list.error': 'Tidak dapat memuat pengingat.',
  'list.retry': 'Coba lagi',
  'delete.action': 'Hapus',
  'delete.pending': 'Menghapus…',
  'delete.label': 'Hapus pengingat: {title}',
  'list.open': 'Buka detail pengingat: {title}',
  'trigger.one': '{count} pengingat',
  'trigger.other': '{count} pengingat',
  'list.aria': 'Pengingat aktif',
  'list.nextRun': 'Jadwal berikutnya',
  'frequency.once': 'Sekali',
  'frequency.every': 'Setiap {value} {unit}',
  ...frequencyId,
  'mark.aria': '{count} tugas terjadwal',
  'hover.more': '{count} lainnya',
} as const

/** English dictionary, key-identical to the Chinese source of truth. */
export const en = {
  'trigger.label': 'Reminders',
  'list.loading': 'Loading reminders…',
  'list.error': 'Could not load reminders.',
  'list.retry': 'Retry',
  'delete.action': 'Delete',
  'delete.pending': 'Deleting…',
  'delete.label': 'Delete reminder: {title}',
  'list.open': 'Open reminder details: {title}',
  'trigger.one': '{count} reminder',
  'trigger.other': '{count} reminders',
  'list.aria': 'Active reminders',
  'list.nextRun': 'Next run',
  'frequency.once': 'Once',
  'frequency.every': 'Every {value} {unit}',
  ...frequencyEn,
  'mark.aria': '{count} scheduled tasks',
  'hover.more': '{count} more',
}

/** Key domain of the Schedule catalog namespace. */
export type ScheduleCatalogKey = keyof typeof en
