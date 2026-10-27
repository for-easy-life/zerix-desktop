import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BRAND_RASTERS, svgWidth } from '../scripts/render-brand-assets.ts'
import { TRAY_ICON_PATHS } from '../scripts/render-tray-icon.ts'

function pngSize(path: string): { width: number; height: number } {
  const png = readFileSync(path)
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

describe('desktop brand assets', () => {
  it('keeps every source self-contained and font-independent so rendering is deterministic', () => {
    for (const source of new Set([...BRAND_RASTERS.map(raster => raster.source), TRAY_ICON_PATHS.source])) {
      const svg = readFileSync(source, 'utf8')
      for (const construct of ['<text', 'Gradient', '<filter']) expect(svg, source).not.toContain(construct)
      // The approved brand sheet ships raster artwork, embedded inline; external references stay forbidden.
      for (const [, reference] of svg.matchAll(/href="([^"]*)"/gu)) expect(reference, source).toMatch(/^data:image\/png;base64,/u)
    }
  })

  it('renders each raster from a source with the same aspect ratio', () => {
    for (const raster of BRAND_RASTERS) {
      const svg = readFileSync(raster.source, 'utf8')
      const height = Number(/<svg\b[^>]*\sheight="(\d+(?:\.\d+)?)"/u.exec(svg)?.[1])
      expect(svgWidth(svg) / height, raster.output).toBeCloseTo(raster.width / raster.height, 3)
    }
    expect(() => svgWidth('<svg viewBox="0 0 1 1"/>')).toThrow('numeric width')
  })

  it('commits each raster at the pixel size its consumer expects', () => {
    for (const raster of BRAND_RASTERS) {
      expect(pngSize(raster.output), raster.output).toEqual({ width: raster.width, height: raster.height })
    }
  })

  it('marks the monogram the tray renderer enlarges', () => {
    expect(readFileSync(TRAY_ICON_PATHS.source, 'utf8')).toContain('<g id="tray-glyph"')
  })
})
