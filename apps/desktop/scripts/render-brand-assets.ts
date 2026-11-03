/**
 * Render every committed raster brand asset from its vector source.
 *
 * The application icons, installer and uninstaller bitmaps, and the Windows tray icon are
 * committed outputs; rerun `pnpm run render:brand-assets` in `apps/desktop` after changing a
 * source SVG. Each output keeps the pixel size its consumer expects: electron-builder reads the
 * application PNGs, and `prepare-windows-installer.ps1` converts the installer PNGs to BMP.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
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

/** One Microsoft Store (MSIX) visual asset: the Windows icon centered on a transparent canvas. */
export interface AppxRaster {
  readonly output: string
  readonly icon: number
  readonly width: number
  readonly height: number
}

/** Taskbar, Start and Store assets electron-builder copies from `build/appx` into the package. */
export const APPX_RASTERS: readonly AppxRaster[] = [
  { output: 'StoreLogo.png', icon: 50, width: 50, height: 50 },
  { output: 'Square44x44Logo.png', icon: 44, width: 44, height: 44 },
  { output: 'Square150x150Logo.png', icon: 100, width: 150, height: 150 },
  { output: 'Wide310x150Logo.png', icon: 100, width: 310, height: 150 },
  // Unplated target sizes are what the taskbar and Start list draw; without them Windows plates the 44px logo.
  ...[16, 24, 32, 48, 256].flatMap(size => ['', '_altform-unplated'].map(form => ({
    output: `Square44x44Logo.targetsize-${String(size)}${form}.png`, icon: size, width: size, height: size,
  }))),
].map(raster => ({ ...raster, output: desktopFile(`build/appx/${raster.output}`) }))

/**
 * Render one MSIX asset by centering the rasterized icon on a transparent canvas.
 * @param svg - Square Windows icon source.
 * @param raster - Icon size and canvas dimensions.
 * @returns PNG bytes.
 */
export async function renderAppxRaster(svg: Buffer, raster: Omit<AppxRaster, 'output'>): Promise<Buffer> {
  const icon = await renderBrandRaster(svg, { width: raster.icon, height: raster.icon, opaque: false })
  const left = Math.floor((raster.width - raster.icon) / 2)
  const top = Math.floor((raster.height - raster.icon) / 2)
  return sharp(icon).extend({ left, right: raster.width - raster.icon - left, top, bottom: raster.height - raster.icon - top,
    background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
}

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
  const windowsIcon = await readFile(desktopFile('resources/icon-windows.svg'))
  await mkdir(desktopFile('build/appx'), { recursive: true })
  for (const raster of APPX_RASTERS) {
    await writeFile(raster.output, await renderAppxRaster(windowsIcon, raster))
    console.info(`brand assets: wrote ${raster.output} (${String(raster.width)}x${String(raster.height)})`)
  }
  const entries = await renderTrayIconEntries(await readFile(TRAY_ICON_PATHS.source))
  await writeFile(TRAY_ICON_PATHS.output, packIco(entries))
  console.info(`brand assets: wrote ${TRAY_ICON_PATHS.output}`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
