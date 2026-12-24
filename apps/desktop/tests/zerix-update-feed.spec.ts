// Zerix: unsigned Windows NSIS installers poll the GitHub Pages feed (ADR 0001).
import { describe, expect, it } from 'vitest'

import { createElectronBuilderConfig } from '../scripts/electron-builder-config.mjs'
import { resolveZerixWindowsUpdateFeed } from '../scripts/zerix-update-feed.mjs'

const base = 'https://for-easy-life.github.io/zerix-desktop'

describe('resolveZerixWindowsUpdateFeed', () => {
  it('points at the win-x64 feed directory under the base URL', () => {
    expect(resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: base, DSH_DESKTOP_UPDATE_CHANNEL: 'develop' }))
      .toEqual({ channel: 'develop', publicUrl: `${base}/dsh-desk/feeds/win-x64/` })
  })

  it('trims a trailing slash and defaults to the stable channel', () => {
    expect(resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: `${base}/` }))
      .toEqual({ channel: 'stable', publicUrl: `${base}/dsh-desk/feeds/win-x64/` })
  })

  it('accepts a custom domain at the root', () => {
    expect(resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: 'https://dl.foreasy.life' })?.publicUrl)
      .toBe('https://dl.foreasy.life/dsh-desk/feeds/win-x64/')
  })

  it('leaves local builds without a base URL feedless', () => {
    expect(resolveZerixWindowsUpdateFeed({})).toBeUndefined()
    expect(resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: '  ' })).toBeUndefined()
  })

  it.each([
    ['plain HTTP', 'http://for-easy-life.github.io/zerix-desktop'],
    ['credentials', 'https://user:pass@for-easy-life.github.io/zerix-desktop'],
    ['a query', `${base}?x=1`],
    ['a fragment', `${base}#x`],
    ['a relative URL', 'zerix-desktop'],
  ])('rejects %s', (_label, value) => {
    expect(() => resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: value })).toThrow('ZERIX_UPDATE_BASE_URL')
  })

  it('rejects an unknown channel', () => {
    expect(() => resolveZerixWindowsUpdateFeed({ ZERIX_UPDATE_BASE_URL: base, DSH_DESKTOP_UPDATE_CHANNEL: 'beta' }))
      .toThrow('invalid update channel')
  })
})

describe('electron-builder config for unsigned installers', () => {
  const unsigned = {
    DSH_DESKTOP_APP_ID: 'com.example.installer',
    DSH_DESKTOP_MANDATORY_UPDATE_TEST_ORIGIN: 'https://policy.example.com',
    DSH_DESKTOP_MANDATORY_UPDATE_CONFIG: JSON.stringify({ allowedAuthOrigins: ['https://login.example.com'] }),
    DSH_DESKTOP_UNSIGNED: '1',
    DSH_DESKTOP_UPDATE_CHANNEL: 'nightly',
    ZERIX_UPDATE_BASE_URL: base,
  }

  it('publishes the Pages feed in the NSIS installer', () => {
    const config = createElectronBuilderConfig({ ...unsigned, DSH_DESKTOP_TARGET_PLATFORM: 'win32', DSH_DESKTOP_TARGET_ARCH: 'x64' }, 'win32', 'x64')
    expect(config.publish).toEqual([{ provider: 'generic', url: `${base}/dsh-desk/feeds/win-x64/`, channel: 'nightly' }])
  })

  it('keeps unsigned macOS builds without a feed', () => {
    const config = createElectronBuilderConfig({ ...unsigned, DSH_DESKTOP_TARGET_PLATFORM: 'darwin', DSH_DESKTOP_TARGET_ARCH: 'arm64' }, 'darwin', 'arm64')
    expect(config.publish).toBeNull()
  })
})
