import { describe, expect, it } from 'vitest'
import { en, formatDesktopMessage, id, resolveDesktopLocale, resolveDesktopStartupLocale } from '../src/locale.ts'

describe('desktop locale dictionaries', () => {
  it('ships the same key set in English and Indonesian', () => {
    expect(Object.keys(id)).toEqual(Object.keys(en))
    expect(resolveDesktopLocale('id-ID').messages).toEqual(id)
    expect(resolveDesktopLocale('id').messages).toEqual(id)
    expect(resolveDesktopLocale('en-US').messages).toEqual(en)
    expect(resolveDesktopLocale('fr-FR').messages).toEqual(en)
    // Chinese system locales are no longer registered: they fall back to English.
    expect(resolveDesktopLocale('zh-Hans-CN').messages).toEqual(en)
  })

  it('formats named values without consuming unknown placeholders', () => {
    expect(formatDesktopMessage('{name}@{version} {missing}', { name: 'plugin', version: '1.2.3' }))
      .toBe('plugin@1.2.3 {missing}')
  })

  it('prefers an explicit supported choice, then the first supported system language', () => {
    expect(resolveDesktopStartupLocale('id', ['en-US']).id).toBe('id')
    expect(resolveDesktopStartupLocale('EN', ['id-ID']).id).toBe('en')
    expect(resolveDesktopStartupLocale(null, ['ja-JP', 'id-ID', 'en-US']).id).toBe('id')
    expect(resolveDesktopStartupLocale(null, ['en-US', 'id-ID']).id).toBe('en')
    expect(resolveDesktopStartupLocale(null, ['ja-JP']).id).toBe('en')
    expect(resolveDesktopStartupLocale(null, []).id).toBe('en')
    expect(resolveDesktopStartupLocale('ja', ['zh-CN']).id).toBe('en')
    expect(resolveDesktopStartupLocale('zh', ['zh-CN']).id).toBe('en')
  })

})
