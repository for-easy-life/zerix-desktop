import type { HeroBrandMarkOwnerProps } from '@foreasylife/zerix-client-ui-conversation/client'
import type { SidebarBrandMarkOwnerProps } from '@foreasylife/zerix-client-ui-sidebar/client'

// The monogram is cut out of its tile so both follow the host's text color in every theme.
const TILE = 'M10 0H30A10 10 0 0 1 40 10V30A10 10 0 0 1 30 40H10A10 10 0 0 1 0 30V10A10 10 0 0 1 10 0Z'
const MONOGRAM = 'M11.5 9H28.5V12.4L15.9 27.6H28.5V31H11.5V27.6L24.1 12.4H11.5Z'

/**
 * Render the Zerix monogram with the presentation requested by its host surface.
 * @param props - Host-supplied mark presentation.
 * @returns the Zerix tile mark.
 */
export function OfficialBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d={TILE + MONOGRAM} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

/**
 * Render the Zerix monogram in place of the blank-session hero artwork.
 * @param props - Host-supplied edge and geometry class.
 * @returns the Zerix tile mark.
 */
export function OfficialHeroMark({ size, className }: HeroBrandMarkOwnerProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d={TILE + MONOGRAM} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

/**
 * Render the Zerix wordmark without its independently slotted mark.
 * @returns the Zerix name wordmark.
 */
export function OfficialBrandName() {
  return (
    <svg width={85} height={24} viewBox="224 9 78 22" fill="none" aria-hidden="true" focusable="false">
      <defs><clipPath id="dsh-brand-x-height"><rect x="284" y="15" width="18" height="16" /></clipPath></defs>
      <path d="M224 9H240V12.2L228.2 27.8H240V31H224V27.8L235.8 12.2H224Z" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="3.2">
        <path d="M245.1 23H257.9A6.4 6.4 0 1 0 256.4 27.1" />
        <path d="M266 31V15M266 22.6A6.6 6.6 0 0 1 272.6 16H274.5" />
        <path d="M281 31V15" />
        <path d="M286.25 13L299.75 33M299.75 13L286.25 33" clipPath="url(#dsh-brand-x-height)" />
      </g>
      <circle cx="281" cy="10.6" r="1.9" fill="currentColor" />
    </svg>
  )
}
