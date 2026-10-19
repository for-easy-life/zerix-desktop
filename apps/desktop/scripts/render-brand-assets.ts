/**
 * Render every committed raster brand asset from its vector source.
 *
 * The application icons, installer and uninstaller bitmaps, and the Windows tray icon are
 * committed outputs; rerun `pnpm run render:brand-assets` in `apps/desktop` after changing a
 * source SVG. Each output keeps the pixel size its consumer expects: electron-builder reads the
 * application PNGs, and `prepare-windows-installer.ps1` converts the installer PNGs to BMP.
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { packIco, renderTrayIconEntries, TRAY_ICON_PATHS } from './render-tray-icon.ts'

/** One committed raster and the vector source it is rendered from. */
export interface BrandRaster {
  readonly source: string
  readonly output: string
  readonly width: number
  readonly height: number
  /** Drops the alpha channel; the uninstaller sidebar becomes a BMP without transparency. */
  readonly opaque: boolean
}

const desktopFile = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url))

/** Rasters rendered by this script, excluding the tray icon that `render-tray-icon.ts` packs. */
export const BRAND_RASTERS: readonly BrandRaster[] = [
  { source: 'resources/icon.svg', output: 'resources/icon.png', width: 1104, height: 1104, opaque: false },
  { source: 'resources/icon-windows.svg', output: 'resources/icon-windows.png', width: 1024, height: 1024, opaque: false },
  { source: 'resources/icon-macos.svg', output: 'resources/icon-macos.png', width: 1024, height: 1024, opaque: false },
  { source: 'installer/assets/brand.svg', output: 'installer/assets/brand.png', width: 600, height: 196, opaque: false },
  { source: 'installer/assets/brand.svg', output: 'installer/assets/brand-2x.png', width: 1200, height: 392, opaque: false },
  { source: 'installer/assets/brand-dark.svg', output: 'installer/assets/brand-dark.png', width: 600, height: 196, opaque: false },
  { source: 'installer/assets/brand-dark.svg', output: 'installer/assets/brand-dark-2x.png', width: 1200, height: 392, opaque: false },
  { source: 'installer/assets/uninstaller-sidebar.svg', output: 'installer/assets/uninstaller-sidebar.png', width: 164, height: 314, opaque: true },
].map(raster => ({ ...raster, source: desktopFile(raster.source), output: desktopFile(raster.output) }))

/**
 * Read the user-unit width an SVG document declares on its root element.
 * @param svg - SVG document text.
 * @returns the declared width.
 */
export function svgWidth(svg: string): number {
  const width = /<svg\b[^>]*\swidth="(\d+(?:\.\d+)?)"/u.exec(svg)?.[1]
  if (width === undefined) throw new Error('brand assets: SVG root requires a numeric width')
  return Number(width)
}

/**
 * Rasterize one vector source at its output size.
 * @param svg - SVG document whose aspect ratio matches the raster.
 * @param raster - Output dimensions and alpha handling.
 * @returns PNG bytes.
 */
export async function renderBrandRaster(svg: Buffer, raster: Pick<BrandRaster, 'width' | 'height' | 'opaque'>): Promise<Buffer> {
  // sharp rasterizes SVG at 72 dpi; scaling the density renders the vector at the target size instead of resampling.
  const image = sharp(svg, { density: 72 * raster.width / svgWidth(svg.toString('utf8')) }).resize(raster.width, raster.height)
  return (raster.opaque ? image.flatten({ background: '#FBFBFB' }) : image).png().toBuffer()
}

async function main(): Promise<void> {
  for (const raster of BRAND_RASTERS) {
    await writeFile(raster.output, await renderBrandRaster(await readFile(raster.source), raster))
    console.info(`brand assets: wrote ${raster.output} (${String(raster.width)}x${String(raster.height)})`)
  }
  const entries = await renderTrayIconEntries(await readFile(TRAY_ICON_PATHS.source))
  await writeFile(TRAY_ICON_PATHS.output, packIco(entries))
  console.info(`brand assets: wrote ${TRAY_ICON_PATHS.output}`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
