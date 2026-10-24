/** Locale bundles for the built-in plugins settings section. */

/** Locale keys the section renders. */
export type PluginsSettingsLocaleKey = 'nav' | 'title' | 'intro' | 'tabs' | 'empty'

/** English copy. */
export const en: Record<PluginsSettingsLocaleKey, string> = {
  nav: 'Built-in plugins',
  title: 'Built-in plugins',
  intro: 'Inspect the plugins this deployment ships.',
  tabs: 'Plugin views',
  empty: 'This deployment exposes no plugin views.',
}

/** Indonesian dictionary, checked complete against the English key set. */
export const id: Record<PluginsSettingsLocaleKey, string> = {
  nav: 'Plugin bawaan',
  title: 'Plugin bawaan',
  intro: 'Periksa plugin yang disertakan dalam penerapan ini.',
  tabs: 'Tampilan plugin',
  empty: 'Penerapan ini tidak menampilkan tampilan plugin apa pun.',
}
