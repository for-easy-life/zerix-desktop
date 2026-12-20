import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')

/** Name carriers a user meets before or during the first launch; each names the product. */
const nameCarriers = [
  'apps/desktop/cli/zerix',
  'apps/desktop/cli/zerix.cmd',
  'apps/desktop/electron-builder.config.d.mts',
  'apps/desktop/installer/extract-report.h',
  'apps/desktop/installer/locales/de_DE.json',
  'apps/desktop/installer/locales/en_US.json',
  'apps/desktop/installer/locales/es_ES.json',
  'apps/desktop/installer/locales/fr_FR.json',
  'apps/desktop/installer/locales/ja_JP.json',
  'apps/desktop/installer/locales/pt_BR.json',
  'apps/desktop/installer/locales/ru_RU.json',
  'apps/desktop/installer/locales/zh_CN.json',
  'apps/desktop/scripts/electron-builder-config.mjs',
  'apps/desktop/scripts/installer.nsh',
  'apps/desktop/src/locale.ts',
  'apps/desktop/tests/expected/about-panel.json',
  'apps/desktop/tests/expected/application-menu-en-US.json',
  'apps/desktop/tests/expected/application-menu-zh-CN.json',
  'apps/desktop/tests/expected/fatal-address-in-use-en.txt',
  'apps/desktop/tests/expected/fatal-address-in-use-zh-CN.txt',
  'apps/desktop/tests/expected/fatal-dialog-en.txt',
  'apps/desktop/tests/expected/fatal-dialog-zh-CN.txt',
  'apps/desktop/tests/expected/fatal-dialog-with-report-en.txt',
  'apps/desktop/tests/expected/fatal-dialog-with-report-zh-CN.txt',
  'apps/desktop/tests/expected/welcome/en.expected.txt',
  'apps/desktop/tests/expected/welcome/en-api-key.expected.txt',
  'apps/desktop/tests/expected/welcome/en-timeout.expected.txt',
  'apps/desktop/tests/expected/welcome/en-waiting.expected.txt',
  'apps/desktop/tests/expected/welcome/zh-CN.expected.txt',
  'apps/desktop/tests/expected/welcome/zh-CN-api-key.expected.txt',
  'apps/desktop/tests/expected/welcome/zh-CN-timeout.expected.txt',
  'apps/desktop/tests/expected/welcome/zh-CN-waiting.expected.txt',
]

/** Process expectation output the product name reaches through the surfaces under test. */
const expectationOutput = readdirSync(new URL('./expected', import.meta.url), { recursive: true })
  .map(entry => String(entry).replaceAll('\\', '/'))
  .filter(entry => /\.(?:json|md|txt)$/u.test(entry))
  .map(entry => `apps/desktop/tests/expected/${entry}`)

/** Every upgrade guide that describes the product rename, whichever release directory holds it. */
const renameGuides = readdirSync(new URL('../../../docs/upgrade-guide', import.meta.url), { recursive: true })
  .map(entry => String(entry).replaceAll('\\', '/'))
  .filter(entry => /desktop-product-rename(?:-zerix)?\/guide(?:\.zh)?\.md$/u.test(entry))
  .map(entry => `docs/upgrade-guide/${entry}`)

describe('desktop product name', () => {
  it('names the product Zerix on every user-visible name carrier', () => {
    expect(renameGuides.length).toBeGreaterThan(0)
    for (const path of [...nameCarriers, ...renameGuides]) expect(read(path), path).toContain('Zerix')
    for (const path of nameCarriers) expect(read(path), path).not.toContain('Zerix Desktop')
    const guide = read('docs/upgrade-guide/v0.3.1/desktop-product-rename-zerix/guide.md')
    expect(guide).toContain('Zerix')
  })

  it('rejects the retired product names on every name carrier and in all expected output', () => {
    for (const path of [...new Set([...nameCarriers, ...expectationOutput, ...renameGuides])]) {
      expect(read(path), path).not.toContain('Zerix Chat')
    }
    for (const path of expectationOutput) expect(read(path), path).not.toContain('Zerix Desktop')
  })

  it('EXE/DMG productName matches the Microsoft Store display name', async () => {
    const { createElectronBuilderConfig } = await import('../scripts/electron-builder-config.mjs')
    const config = createElectronBuilderConfig({
      DSH_DESKTOP_APP_ID: 'com.example.installer',
      DSH_DESKTOP_MANDATORY_UPDATE_TEST_ORIGIN: 'https://policy.example.com',
      DSH_DESKTOP_MANDATORY_UPDATE_CONFIG: JSON.stringify({ allowedAuthOrigins: ['https://login.example.com'] }),
      DSH_DESKTOP_TARGET_PLATFORM: 'win32',
      DSH_DESKTOP_TARGET_ARCH: 'x64',
      DSH_DESKTOP_UNSIGNED: '1',
      DOWNLOAD_TEST_ORIGIN: 'https://desktop-updates.example.com',
      DOWNLOAD_TEST_RELEASE_ID: '0123456789abcdef0123456789abcdef',
    }, 'win32', 'x64')
    expect(config.productName).toBe(config.appx.displayName)
    expect(config.appx.displayName).toBe('Zerix')
  })
})
