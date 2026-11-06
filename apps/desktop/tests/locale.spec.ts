import { describe, expect, it } from 'vitest'
import { en, formatDesktopMessage, id, resolveDesktopLocale, resolveDesktopStartupLocale, zh } from '../src/locale.ts'

describe('desktop locale dictionaries', () => {
  it('ships the same key set in Indonesian, English, and Chinese', () => {
    expect(Object.keys(zh)).toEqual(Object.keys(en))
    expect(Object.keys(id)).toEqual(Object.keys(en))
    expect(resolveDesktopLocale('id-ID')).toEqual({ id: 'id', messages: id })
    expect(resolveDesktopLocale('zh-Hans-CN').messages).toEqual(zh)
    expect(resolveDesktopLocale('en-US').messages).toEqual(en)
    expect(resolveDesktopLocale('fr-FR').messages).toEqual(en)
  })

  it('formats named values without consuming unknown placeholders', () => {
    expect(formatDesktopMessage('{name}@{version} {missing}', { name: 'plugin', version: '1.2.3' }))
      .toBe('plugin@1.2.3 {missing}')
  })

  it('prefers an explicit supported choice and otherwise opens in Indonesian whatever the system languages', () => {
    expect(resolveDesktopStartupLocale('zh', ['en-US']).id).toBe('zh-CN')
    expect(resolveDesktopStartupLocale('EN', ['zh-CN']).id).toBe('en')
    expect(resolveDesktopStartupLocale('id', ['en-US']).id).toBe('id')
    expect(resolveDesktopStartupLocale(null, ['ja-JP', 'zh-Hant', 'en-US']).id).toBe('id')
    expect(resolveDesktopStartupLocale(null, ['en-US', 'zh-CN']).id).toBe('id')
    expect(resolveDesktopStartupLocale(null, []).id).toBe('id')
    expect(resolveDesktopStartupLocale('ja', ['zh-CN']).id).toBe('id')
  })

})
