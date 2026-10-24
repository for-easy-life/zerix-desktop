/** Pure archive-format and immutable-manifest helpers. */

import { createHash } from 'node:crypto'
import { basename } from 'node:path'
import { AGENT_NOTE_CLASSES } from './agent-note-tree.ts'

/**
 * Versioned fields in the frozen-content manifest.
 *
 * Version 1 sealed bilingual triplets (`foo.md`, `foo.zh.md`, `foo.i18n.yaml`);
 * version 2 seals one English file per note. The bump is the scripted removal of
 * the Chinese documentation layer (issue #49).
 */
export interface ArchiveManifest {
  version: 1 | 2
  files: Readonly<Record<string, string>>
}

/** Hash one archived artifact independently of the repository's Git object format. */
function archiveContentHash(content: Buffer): string {
  return `sha256:${createHash('sha256').update(content).digest('hex')}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Parse the archive manifest and reject fields or hashes outside its closed schema. */
export function parseArchiveManifest(content: string): ArchiveManifest {
  const value: unknown = JSON.parse(content)
  if (!isRecord(value)) throw new Error('expected a JSON object')
  const fields = Object.keys(value).sort()
  if (fields.join(',') !== 'files,version') throw new Error('expected exactly the fields `version` and `files`')
  if (value.version !== 1 && value.version !== 2) throw new Error('unsupported manifest version (expected 1 or 2)')
  if (!isRecord(value.files)) throw new Error('`files` must be an object')
  const files: Record<string, string> = {}
  for (const [path, hash] of Object.entries(value.files)) {
    if (typeof hash !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(hash)) {
      throw new Error(`invalid content hash for ${path}`)
    }
    files[path] = hash
  }
  return { version: value.version, files }
}

/** Render the current (version 2) archive manifest with deterministic path ordering. */
export function renderArchiveManifest(files: Readonly<Record<string, string>>): string {
  return `${JSON.stringify({
    version: 2,
    files: Object.fromEntries(Object.entries(files).sort(([left], [right]) => left.localeCompare(right))),
  }, null, 2)}\n`
}

function validDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function validateMetadata(path: string, content: Buffer, sourceBase: string): string[] {
  const errors: string[] = []
  const lines = content.toString('utf8').split('\n')
  const status = lines.findIndex(line => line.startsWith('Status:'))
  if (lines[status] !== 'Status: implemented') errors.push(`${path}: requires \`Status: implemented\``)
  const archived = /^Archived: (\d{4}-\d{2}-\d{2})$/.exec(lines[status + 1] ?? '')?.[1]
  if (status < 0 || archived === undefined || !validDate(archived)) {
    errors.push(`${path}: requires \`Archived: YYYY-MM-DD\` with a valid date immediately after the status`)
  } else if (archived < sourceBase.slice(0, 10)) {
    errors.push(`${path}: archive date ${archived} predates the note filename`)
  }
  return errors
}

/** Validate the closed kind tree and implemented/archive metadata of one English file per note. */
export function validateArchiveArtifacts(artifacts: ReadonlyMap<string, Buffer>): string[] {
  const errors: string[] = []
  for (const [path, content] of [...artifacts].sort(([left], [right]) => left.localeCompare(right))) {
    if (/\.zh\.md$/.test(path) || /\.i18n\.yaml$/.test(path)) {
      errors.push(`${path}: translation artifacts were removed with the Chinese documentation layer (issue #49); the archive holds one English file per note`)
      continue
    }
    const match = /^([^/]+)\/(\d{4}-\d{2}-\d{2}-.+?)\.md$/.exec(path)
    if (match?.[1] === undefined || match[2] === undefined) {
      errors.push(`${path}: expected {kind}/yyyy-mm-dd-topic.md`)
      continue
    }
    if (!(AGENT_NOTE_CLASSES as readonly string[]).includes(match[1])) {
      errors.push(`${path}: unknown Agent Note kind ${JSON.stringify(match[1])}`)
      continue
    }
    errors.push(...validateMetadata(path, content, basename(match[2])))
  }
  return errors
}

/**
 * The one authorized seal migration: dropping the bilingual triplets' translation
 * halves and re-sealing the surviving English files (issue #49). Exactly the
 * baseline's `.md` seals may survive, so nothing but the removed translation
 * artifacts disappears; hash changes are content-bound by `extendArchiveManifest`.
 */
function validateTranslationRemovalMigration(
  baseline: ArchiveManifest,
  current: ArchiveManifest,
): string[] {
  const expected = Object.keys(baseline.files).filter(path => path.endsWith('.md') && !path.endsWith('.zh.md')).sort()
  const actual = Object.keys(current.files).sort()
  const errors: string[] = []
  for (const path of expected) {
    if (!actual.includes(path)) errors.push(`${path}: sealed manifest entry is missing`)
  }
  for (const path of actual) {
    if (!expected.includes(path)) errors.push(`${path}: unexpected manifest entry`)
  }
  return errors
}

/** Reject sealed changes except the authorized translation-removal migration. */
export function validateArchiveManifestExtension(
  baseline: ArchiveManifest,
  current: ArchiveManifest,
): string[] {
  if (baseline.version === 1 && current.version === 2) {
    return validateTranslationRemovalMigration(baseline, current)
  }
  if (baseline.version !== current.version) {
    return [`archived/manifest.json: cannot move manifest version from ${baseline.version} to ${current.version}`]
  }
  const errors: string[] = []
  for (const [path, expected] of Object.entries(baseline.files)) {
    const actual = current.files[path]
    if (actual === undefined) errors.push(`${path}: sealed manifest entry is missing`)
    else if (actual !== expected) errors.push(`${path}: sealed manifest hash changed`)
  }
  return errors
}

/** Preserve every sealed path/hash and append hashes for newly archived artifacts. */
export function extendArchiveManifest(
  existing: ArchiveManifest,
  artifacts: ReadonlyMap<string, Buffer>,
): { files: Record<string, string>; added: string[]; errors: string[] } {
  const errors: string[] = []
  const files: Record<string, string> = { ...existing.files }
  for (const [path, expected] of Object.entries(existing.files)) {
    const content = artifacts.get(path)
    if (content === undefined) errors.push(`${path}: sealed artifact is missing`)
    else if (archiveContentHash(content) !== expected) errors.push(`${path}: sealed content hash changed`)
  }
  const added: string[] = []
  for (const [path, content] of [...artifacts].sort(([left], [right]) => left.localeCompare(right))) {
    if (files[path] !== undefined) continue
    files[path] = archiveContentHash(content)
    added.push(path)
  }
  return { files, added, errors }
}

/** Recompute every seal from the current artifacts (the scripted re-seal path). */
export function resealArchiveManifest(
  artifacts: ReadonlyMap<string, Buffer>,
): { files: Record<string, string> } {
  const files: Record<string, string> = {}
  for (const [path, content] of [...artifacts].sort(([left], [right]) => left.localeCompare(right))) {
    files[path] = archiveContentHash(content)
  }
  return { files }
}
