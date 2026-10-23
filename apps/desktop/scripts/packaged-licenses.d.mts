/** Repository license files every packaged application carries under `licenses/`. */
export const PACKAGED_LICENSE_FILES: readonly string[]

/**
 * Reject a built output that omits or alters a repository license file.
 * @param resourcesDir - Assembled application resources directory.
 * @returns Resolves when `licenses/` carries both repository files byte for byte.
 */
export function verifyPackagedLicenses(resourcesDir: string): Promise<void>
