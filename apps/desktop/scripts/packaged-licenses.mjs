/** Verify the packaged application ships the repository license files unchanged. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Repository license files every packaged application carries under `licenses/`. */
export const PACKAGED_LICENSE_FILES = ['LICENSE', 'THIRD_PARTY_NOTICES.md']

/**
 * Reject a built output that omits or alters a repository license file.
 * @param {string} resourcesDir Assembled application resources directory.
 * @returns {Promise<void>} Resolves when `licenses/` carries both repository files byte for byte.
 */
export async function verifyPackagedLicenses(resourcesDir) {
  for (const name of PACKAGED_LICENSE_FILES) {
    const expected = await readFile(fileURLToPath(new URL(`../../../${name}`, import.meta.url)))
    let packaged
    try {
      packaged = await readFile(join(resourcesDir, 'licenses', name))
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
        throw new Error(`Packaged licenses: missing from the built output: licenses/${name}`)
      }
      throw error
    }
    if (!packaged.equals(expected)) throw new Error(`Packaged licenses: bytes changed: licenses/${name}`)
  }
}
