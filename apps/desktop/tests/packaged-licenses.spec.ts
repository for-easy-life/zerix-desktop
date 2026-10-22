import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PACKAGED_LICENSE_FILES } from '../scripts/packaged-licenses.mjs'

// The hook imports the built tree, which a clean checkout has not produced; this is the path it resolves.
vi.mock('/apps/desktop/lib/types/runtime-tree.js', () => ({ verifyDesktopRuntime: async () => {} }))

const ENVIRONMENT = {
  DSH_DESKTOP_APP_ID: 'com.example.licenses',
  DSH_DESKTOP_TARGET_PLATFORM: 'darwin',
  DSH_DESKTOP_TARGET_ARCH: 'arm64',
  DSH_DESKTOP_UNSIGNED: '1',
}

const roots: string[] = []
afterEach(async () => {
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true })
})

/** Copy the repository license files into an assembled resources directory. */
async function stageLicenses(resourcesDir: string): Promise<void> {
  await mkdir(join(resourcesDir, 'licenses'), { recursive: true })
  for (const name of PACKAGED_LICENSE_FILES) {
    await cp(new URL(`../../../${name}`, import.meta.url), join(resourcesDir, 'licenses', name))
  }
}

/**
 * Stage one resources directory as electron-builder's extraResources leave it.
 * @returns The resources directory the packaging hook verifies.
 */
async function builtOutput(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'packaged-licenses-'))
  roots.push(root)
  const resourcesDir = join(root, 'resources')
  await stageLicenses(resourcesDir)
  return resourcesDir
}

/**
 * Run the packaging hook that verifies the built output.
 * @param resourcesDir Assembled application resources directory.
 */
async function packageWith(resourcesDir: string): Promise<void> {
  const { createElectronBuilderConfig } = await import('../scripts/electron-builder-config.mjs')
  const config = createElectronBuilderConfig(ENVIRONMENT, 'darwin', 'arm64')
  await config.afterPack({ appOutDir: dirname(resourcesDir), packager: { getResourcesDir: () => resourcesDir } } as never)
}

describe('packaged license files', () => {
  it('carries both repository license files in the built output', async () => {
    await expect(packageWith(await builtOutput())).resolves.toBeUndefined()
  })

  it.each(PACKAGED_LICENSE_FILES)('rejects a built output without licenses/%s', async (name: string) => {
    const resourcesDir = await builtOutput()
    await rm(join(resourcesDir, 'licenses', name))
    await expect(packageWith(resourcesDir)).rejects.toThrow(`missing from the built output: licenses/${name}`)
  })

  it.each(PACKAGED_LICENSE_FILES)('rejects a built output whose licenses/%s differs from the repository file', async (name: string) => {
    const resourcesDir = await builtOutput()
    await writeFile(join(resourcesDir, 'licenses', name), 'not the repository file\n')
    await expect(packageWith(resourcesDir)).rejects.toThrow(`bytes changed: licenses/${name}`)
  })
})
