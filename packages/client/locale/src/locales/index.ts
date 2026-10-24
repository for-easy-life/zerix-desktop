/**
 * The common-namespace dictionary pair. en is the source of truth for the
 * key set; id is checked complete against it — a missing or extra id key is a
 * compile error.
 */
export { id } from './id.ts'
export { en } from './en.ts'
export type { CommonKey } from './en.ts'
