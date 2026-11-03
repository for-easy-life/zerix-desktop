import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { applyZerixPaths, resolveZerixHome, resolveZerixUserData } from '../src/zerix-paths.ts'

const home = join('/home', 'user')
const appData = join('/home', 'user', 'AppData', 'Roaming')

function fakeApp(switches: readonly string[] = []) {
  return {
    commandLine: { hasSwitch: (name: string) => switches.includes(name) },
    getPath: vi.fn(() => appData),
    setPath: vi.fn(),
  }
}

describe('Zerix data locations', () => {
  it('defaults the home to ~/.zrx', () => {
    expect(resolveZerixHome({}, home)).toBe(join(home, '.zrx'))
  })

  it.each(['', '   '])('treats a blank DSH_HOME (%j) as unset, as upstream does', (value) => {
    expect(resolveZerixHome({ DSH_HOME: value }, home)).toBe(join(home, '.zrx'))
  })

  it('keeps an explicit DSH_HOME', () => {
    expect(resolveZerixHome({ DSH_HOME: '/tmp/dev-home' }, home)).toBe('/tmp/dev-home')
  })

  it('puts userData under @foreasylife/zrx-desktop', () => {
    expect(resolveZerixUserData(appData)).toBe(join(appData, '@foreasylife', 'zrx-desktop'))
  })

  it('exports the home for the Host and moves userData', () => {
    const app = fakeApp()
    const env: NodeJS.ProcessEnv = {}
    applyZerixPaths(app, env, home)
    expect(env.DSH_HOME).toBe(join(home, '.zrx'))
    expect(app.setPath).toHaveBeenCalledWith('userData', join(appData, '@foreasylife', 'zrx-desktop'))
  })

  it('leaves an explicit --user-data-dir and DSH_HOME alone', () => {
    const app = fakeApp(['user-data-dir'])
    const env: NodeJS.ProcessEnv = { DSH_HOME: '/tmp/dev-home' }
    applyZerixPaths(app, env, home)
    expect(env.DSH_HOME).toBe('/tmp/dev-home')
    expect(app.setPath).not.toHaveBeenCalled()
  })
})
