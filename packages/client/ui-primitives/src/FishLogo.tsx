import type { IconProps } from './icons/props.ts'

/** Native viewBox of {@link FISH_LOGO_PATH} (width and height in user units). */
export const FISH_LOGO_VIEWBOX = { width: 22, height: 19.5 }

/** Stroke width of {@link FISH_LOGO_PATH} in viewBox units; the path is a centerline, not a filled outline. */
export const FISH_LOGO_STROKE_WIDTH = 2

/**
 * The For Easy Life "e"-with-arrow mark as a stroke centerline (round caps and joins), exported for
 * consumers that compose their own svg around the same geometry. A hand-traced placeholder of the
 * approved raster icon until the designer's vector source lands.
 */
export const FISH_LOGO_PATH = 'M12.67 4A7.6 7.6 0 1 0 16 13.33M2.17 12.17C7.5 12 13.5 9 20.83 1.33M16.33 1.33H20.83V5.67'

/**
 * Render the brand mark.
 * @param props.size - width in px (default 24; height keeps the 22:19.5 ratio).
 * @param props.className - extra class for layout placement.
 * @returns the logo svg (aria-hidden; pair with the wordmark for accessibility).
 */
export function FishLogo({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={(size * FISH_LOGO_VIEWBOX.height) / FISH_LOGO_VIEWBOX.width}
      className={className}
      viewBox={`0 0 ${FISH_LOGO_VIEWBOX.width} ${FISH_LOGO_VIEWBOX.height}`}
      fill="none"
      aria-hidden="true"
    >
      <path d={FISH_LOGO_PATH} stroke="currentColor" strokeWidth={FISH_LOGO_STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
