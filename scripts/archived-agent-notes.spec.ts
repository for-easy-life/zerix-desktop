import { describe, expect, it } from 'vitest'
import {
  extendArchiveManifest,
  parseArchiveManifest,
  renderArchiveManifest,
  resealArchiveManifest,
  validateArchiveArtifacts,
  validateArchiveManifestExtension,
  type ArchiveManifest,
} from './archived-agent-notes.ts'
import { isArchivedAgentNotePath } from './repo-files.ts'

const HASH_A = `sha256:${'a'.repeat(64)}`
const HASH_B = `sha256:${'b'.repeat(64)}`

function fixture(): Map<string, Buffer> {
  const base = '2026-07-26-example'
  const source = Buffer.from('# Agent Note: Example\n\nStatus: implemented\nArchived: 2026-07-26\n\n## Problem\n\nExample.\n')
  return new Map([[`process/${base}.md`, source]])
}

describe('archived Agent Notes', () => {
  it('recognizes archived paths with POSIX and Windows separators', () => {
    expect(isArchivedAgentNotePath('.agents/notes/archived/process/example.md')).toBe(true)
    expect(isArchivedAgentNotePath('.agents\\notes\\archived\\process\\example.md')).toBe(true)
    expect(isArchivedAgentNotePath('.agents/notes/implemented/process/example.md')).toBe(false)
  })

  it('accepts one complete implemented note with matching archive metadata', () => {
    expect(validateArchiveArtifacts(fixture())).toEqual([])
  })

  it.each(['# Agent Note：Example', '# Historical decision'])('preserves historical formatting: %s', (title) => {
    const artifacts = fixture()
    const base = '2026-07-26-example'
    artifacts.set(`process/${base}.md`, Buffer.from(`${title}\nStatus: implemented\nArchived: 2026-07-26\n`))
    expect(validateArchiveArtifacts(artifacts)).toEqual([])
  })

  it.each([
    ['Status: proposed\nArchived: 2026-07-26', /requires `Status: implemented`/],
    ['Status: implemented\n\nArchived: 2026-07-26', /immediately after the status/],
    ['Status: implemented\nArchived: 2026-02-30', /valid date/],
    ['Status: implemented\nArchived: 2026-07-25', /predates the note filename/],
  ])('rejects invalid archive metadata: %s', (metadata, error) => {
    const artifacts = fixture()
    const base = '2026-07-26-example'
    artifacts.set(`process/${base}.md`, Buffer.from(`# Historical decision\n${metadata}\n`))
    expect(validateArchiveArtifacts(artifacts).join('\n')).toMatch(error)
  })

  it('rejects translation artifacts left over from the Chinese documentation layer', () => {
    const artifacts = fixture()
    const base = '2026-07-26-example'
    artifacts.set(`process/${base}.zh.md`, Buffer.from('# Agent Note: Example\n'))
    artifacts.set(`process/${base}.i18n.yaml`, Buffer.from(`${base}.md: deadbeef\n`))
    const errors = validateArchiveArtifacts(artifacts).join('\n')
    expect(errors.match(/translation artifacts were removed with the Chinese documentation layer/g)).toHaveLength(2)
  })

  it('rejects incomplete archives and invalid archive headers', () => {
    const artifacts = fixture()
    artifacts.set('process/2026-07-26-example.md', Buffer.from('# Agent Note: Example\n\nStatus: proposed\nArchived: yesterday\n'))
    artifacts.set('process/undated.md', Buffer.from('Status: implemented\nArchived: 2026-07-26\n'))
    const errors = validateArchiveArtifacts(artifacts).join('\n')
    expect(errors).toMatch(/requires `Archived: YYYY-MM-DD`/)
    expect(errors).toMatch(/process\/undated\.md: expected \{kind\}\/yyyy-mm-dd-topic\.md/)
  })

  it('extends the manifest without permitting a sealed change or removal', () => {
    const artifacts = fixture()
    const empty: ArchiveManifest = { version: 2, files: {} }
    const first = extendArchiveManifest(empty, artifacts)
    expect(first.errors).toEqual([])
    expect(first.added).toHaveLength(1)

    const sealed: ArchiveManifest = { version: 2, files: first.files }
    const changed = new Map(artifacts)
    changed.set('process/2026-07-26-example.md', Buffer.from('changed'))
    expect(extendArchiveManifest(sealed, changed).errors).toEqual([
      'process/2026-07-26-example.md: sealed content hash changed',
    ])
    changed.delete('process/2026-07-26-example.md')
    expect(extendArchiveManifest(sealed, changed).errors).toContain(
      'process/2026-07-26-example.md: sealed artifact is missing',
    )
  })

  it('rejects replacing manifest seals alongside changed archive content', () => {
    const artifacts = fixture()
    const initial = extendArchiveManifest({ version: 2, files: {} }, artifacts)
    const baseline: ArchiveManifest = { version: 2, files: initial.files }
    const path = 'process/2026-07-26-example.md'
    const changedArtifacts = new Map(artifacts)
    changedArtifacts.set(path, Buffer.from('changed'))
    const replacement = extendArchiveManifest({ version: 2, files: {} }, changedArtifacts)
    const current: ArchiveManifest = { version: 2, files: replacement.files }

    expect(extendArchiveManifest(current, changedArtifacts).errors).toEqual([])
    expect(validateArchiveManifestExtension(baseline, current)).toEqual([
      `${path}: sealed manifest hash changed`,
    ])
    const removed: ArchiveManifest = {
      version: 2,
      files: Object.fromEntries(Object.entries(current.files).filter(([candidate]) => candidate !== path)),
    }
    expect(validateArchiveManifestExtension(baseline, removed)).toContain(
      `${path}: sealed manifest entry is missing`,
    )
  })

  it('accepts the translation-removal migration only as a pure re-seal of the English files', () => {
    const baseline: ArchiveManifest = {
      version: 1,
      files: {
        'process/2026-07-26-example.md': HASH_A,
        'process/2026-07-26-example.zh.md': HASH_A,
        'process/2026-07-26-example.i18n.yaml': HASH_A,
      },
    }
    const migrated: ArchiveManifest = { version: 2, files: { 'process/2026-07-26-example.md': HASH_B } }
    expect(validateArchiveManifestExtension(baseline, migrated)).toEqual([])

    // A dropped English seal is not the migration.
    expect(validateArchiveManifestExtension(baseline, { version: 2, files: {} })).toEqual([
      'process/2026-07-26-example.md: sealed manifest entry is missing',
    ])
    // Neither is an invented one.
    expect(validateArchiveManifestExtension(baseline, {
      version: 2,
      files: { 'process/2026-07-26-example.md': HASH_B, 'process/other.md': HASH_B },
    })).toEqual(['process/other.md: unexpected manifest entry'])
    // And the manifest cannot go back to the triplet schema.
    expect(validateArchiveManifestExtension(migrated, baseline)).toEqual([
      'archived/manifest.json: cannot move manifest version from 2 to 1',
    ])
  })

  it('re-seals every artifact from its current content', () => {
    const artifacts = fixture()
    const sealed = resealArchiveManifest(artifacts)
    expect(Object.keys(sealed.files)).toEqual(['process/2026-07-26-example.md'])
    const changed = new Map(artifacts)
    changed.set('process/2026-07-26-example.md', Buffer.from('changed'))
    expect(resealArchiveManifest(changed).files).not.toEqual(sealed.files)
  })

  it('round-trips the deterministic manifest schema', () => {
    const content = renderArchiveManifest({ 'process/z.md': HASH_A })
    expect(parseArchiveManifest(content)).toEqual({
      version: 2,
      files: { 'process/z.md': HASH_A },
    })
  })

  it('parses both manifest schema versions and rejects unknown ones', () => {
    expect(parseArchiveManifest(JSON.stringify({ version: 1, files: {} })).version).toBe(1)
    expect(parseArchiveManifest(JSON.stringify({ version: 2, files: {} })).version).toBe(2)
    expect(() => parseArchiveManifest(JSON.stringify({ version: 3, files: {} }))).toThrow(/unsupported manifest version/)
    expect(() => parseArchiveManifest(JSON.stringify({ version: 2, files: { 'a.md': 'nope' } }))).toThrow(/invalid content hash/)
    expect(() => parseArchiveManifest(JSON.stringify({ version: 2, files: {}, extra: 1 }))).toThrow(/expected exactly the fields/)
  })
})
