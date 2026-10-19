import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const installer = read('scripts/installer.nsh')

describe('installer compatibility with installations from before the product rename', () => {
  it('declares the legacy executable name', () => {
    expect(installer).toContain('!define /ifndef DSH_LEGACY_EXECUTABLE_FILENAME "DeepSeek Harness.exe"')
  })

  it('treats either executable as the running application, including while an update waits', () => {
    const finder = installer.slice(installer.indexOf('!macro dshFindApplicationProcess'), installer.indexOf('!macro customCheckAppRunning'))
    expect(finder).toContain('${APP_EXECUTABLE_FILENAME}')
    expect(finder).toContain('${DSH_LEGACY_EXECUTABLE_FILENAME}')
    const check = installer.slice(installer.indexOf('!macro customCheckAppRunning'))
    const body = check.slice(0, check.indexOf('!macroend'))
    expect(body.match(/!insertmacro dshFindApplicationProcess/gu)).toHaveLength(2)
    expect(body).not.toContain('InstallerFindProcess')
  })

  it('accepts a registered installation folder that still holds the legacy executable', () => {
    const preflight = read('installer/path.nsh')
    expect(preflight).toContain('${AndIfNot} ${FileExists} "$INSTDIR\\${DSH_LEGACY_EXECUTABLE_FILENAME}"')
  })

  // Another installation, such as an upstream build with a different application ID, may own that directory.
  it('leaves the legacy product directory under %APPDATA% in place on uninstall', () => {
    const uninstall = read('installer/uninstall.nsh')
    expect(uninstall).not.toContain('DeepSeek Harness')
    expect(uninstall).not.toContain('DSH_LEGACY_')
  })
})
