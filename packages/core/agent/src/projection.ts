import type { TurnBoundaryProjection } from './types.ts'
import type {} from '@foreasylife/zerix-session-projection'

declare module '@foreasylife/zerix-session-projection/types' {
  interface SessionProjectionStateMap {
    /** The agent session's open/last turn and step boundary facts (whole value). */
    turnBoundary: TurnBoundaryProjection
  }
}

export {}
