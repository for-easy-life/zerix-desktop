import { describe, expect, it } from 'vitest'
import { desktopByokEnabled } from '../src/byok.ts'

describe('desktopByokEnabled', () => {
  it('is off by default and on for any flag set to 1 or true', () => {
    expect(desktopByokEnabled({})).toBe(false)
    expect(desktopByokEnabled({ ZERIX_ENABLE_BYOK: '0' })).toBe(false)
    expect(desktopByokEnabled({ ZERIX_ENABLE_BYOK: 'yes' })).toBe(false)
    expect(desktopByokEnabled({ ZERIX_ENABLE_BYOK: '1' })).toBe(true)
    expect(desktopByokEnabled({ ENABLE_BYOK: 'true' })).toBe(true)
    expect(desktopByokEnabled({ DSH_ENABLE_BYOK: '1' })).toBe(true)
  })
})
