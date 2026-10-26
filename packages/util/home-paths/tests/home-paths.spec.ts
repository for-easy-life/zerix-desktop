import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_ZERIX_HOME_DISPLAY,
  DEFAULT_DSH_HOME_DISPLAY,
  ZERIX_HOME_DIR_NAME,
  DSH_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultZerixHome,
  defaultDshHome,
  zerixCachePath,
  dshCachePath,
  zerixHomeDisplay,
  dshHomeDisplay,
  zerixHomePath,
  dshHomePath,
  expandHomePath,
  resolveAgentsHome,
  resolveZerixHome,
} from '@foreasylife/zerix-home-paths'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('zerix path helpers', () => {
  it('owns the shared default Zerix home directory name', () => {
    expect(ZERIX_HOME_DIR_NAME).toBe('.zerix')
    expect(DSH_HOME_DIR_NAME).toBe('.zerix')
    expect(DEFAULT_ZERIX_HOME_DISPLAY).toBe('~/.zerix')
    expect(DEFAULT_DSH_HOME_DISPLAY).toBe('~/.zerix')
    expect(defaultZerixHome()).toBe(join(homedir(), '.zerix'))
    expect(defaultDshHome()).toBe(join(homedir(), '.zerix'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.zerix')).toBe(join(homedir(), '.zerix'))
    expect(expandHomePath('~\\.zerix')).toBe(join(homedir(), '.zerix'))
    expect(expandHomePath('/tmp/.zerix')).toBe('/tmp/.zerix')
    expect(expandHomePath('~other/.zerix')).toBe('~other/.zerix')
  })

  it('resolves explicit path before ZERIX_HOME / DSH_HOME and the default', () => {
    const envHome = join(homedir(), 'env-zerix')

    expect(resolveZerixHome('/tmp/explicit-zerix', { ZERIX_HOME: '~/env-zerix' })).toBe(resolve('/tmp/explicit-zerix'))
    expect(resolveZerixHome(undefined, { ZERIX_HOME: '~/env-zerix' })).toBe(envHome)
    expect(resolveZerixHome(undefined, { DSH_HOME: '~/env-zerix' })).toBe(envHome)
    expect(resolveZerixHome(undefined, {})).toBe(defaultZerixHome())
  })

  it('treats an empty or whitespace-only ZERIX_HOME as unset', () => {
    expect(resolveZerixHome(undefined, { ZERIX_HOME: '' })).toBe(defaultZerixHome())
    expect(resolveZerixHome(undefined, { ZERIX_HOME: '   ' })).toBe(defaultZerixHome())
  })

  it('joins child segments onto the resolved ZERIX_HOME', () => {
    vi.stubEnv('ZERIX_HOME', '~/env-zerix')
    expect(zerixHomePath()).toBe(join(homedir(), 'env-zerix'))
    expect(zerixHomePath('storages', 'cache')).toBe(join(homedir(), 'env-zerix', 'storages', 'cache'))
    expect(dshHomePath('storages', 'cache')).toBe(join(homedir(), 'env-zerix', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', () => {
    expect(zerixHomeDisplay(resolve(defaultZerixHome()))).toBe('~/.zerix')
    expect(dshHomeDisplay(resolve(defaultDshHome()))).toBe('~/.zerix')
    expect(zerixHomeDisplay('/some/other/root')).toBe('$ZERIX_HOME')
    expect(dshHomeDisplay('/some/other/root')).toBe('$ZERIX_HOME')
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before ZERIX_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { ZERIX_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { ZERIX_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('treats an empty or whitespace-only ZERIX_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { ZERIX_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { ZERIX_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()))).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root')).toBe('$ZERIX_AGENTS_HOME')
  })

  it.each([
    [undefined, join(homedir(), '.zerix')],
    ['', join(homedir(), '.zerix')],
    ['   ', join(homedir(), '.zerix')],
    ['~/env-zerix', join(homedir(), 'env-zerix')],
    ['./relative-zerix', resolve('./relative-zerix')],
  ] as const)('resolves cache paths with ZERIX_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('ZERIX_HOME', home)
    try {
      expect(zerixCachePath()).toBe(join(expectedHome, 'cache'))
      expect(zerixCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
      expect(dshCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('ZERIX_HOME', '~/env-zerix')
    try {
      expect(zerixCachePath({ zerixHome: '~/explicit-zerix' })).toBe(join(homedir(), 'explicit-zerix', 'cache'))
      expect(zerixCachePath({ zerixHome: './explicit-zerix' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-zerix/cache/attachments/request-images'))
      expect(zerixCachePath({}, 'attachments')).toBe(join(homedir(), 'env-zerix', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'zerix-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
