/** Server form model: validation, header-to-credential mapping, write ops, and import parsing. */

import { describe, expect, it } from 'vitest'
import {
  addOps, blankHeader, credentialRefOf, deleteOps, draftOf, editOps, headerDraftOf, isSecretHeaderName, parseImport, planOf,
  validateDraft, type ServerDraft,
} from '../src/client/server-form.ts'

const taken = new Set(['notion'])
const draft = (patch: Partial<ServerDraft> = {}): ServerDraft => ({ name: 'app', url: 'https://x.example/mcp', headers: [], ...patch })
const errors = (value: ServerDraft): string[] => validateDraft(value, taken).map(issue => issue.error)

describe('validateDraft', () => {
  it('accepts a valid remote server', () => {
    expect(errors(draft())).toEqual([])
  })

  it('checks the name charset, length, and uniqueness', () => {
    expect(errors(draft({ name: '' }))).toEqual(['name-required'])
    expect(errors(draft({ name: 'has space' }))).toEqual(['name-pattern'])
    expect(errors(draft({ name: 'a'.repeat(33) }))).toEqual(['name-pattern'])
    expect(errors(draft({ name: 'a'.repeat(32) }))).toEqual([])
    expect(errors(draft({ name: 'notion' }))).toEqual(['name-taken'])
  })

  it('accepts only http(s) URLs', () => {
    expect(errors(draft({ url: '' }))).toEqual(['url-required'])
    expect(errors(draft({ url: 'not a url' }))).toEqual(['url-invalid'])
    expect(errors(draft({ url: 'ftp://x.example' }))).toEqual(['url-invalid'])
    expect(errors(draft({ url: 'http://localhost:3000/mcp' }))).toEqual([])
  })

  it('checks header names and values', () => {
    const row = (name: string, value: string) => ({ ...blankHeader(), name, value })
    expect(errors(draft({ headers: [blankHeader()] }))).toEqual([])
    expect(errors(draft({ headers: [row('', 'v')] }))).toEqual(['header-name-required'])
    expect(errors(draft({ headers: [row('bad name', 'v')] }))).toEqual(['header-name-invalid'])
    expect(errors(draft({ headers: [row('X-A', 'v'), row('x-a', 'w')] }))).toEqual(['header-name-duplicate'])
    expect(errors(draft({ headers: [row('X-A', '')] }))).toEqual(['header-value-required'])
  })

  it('lets a saved secret keep its value but requires one when it is being replaced', () => {
    const saved = headerDraftOf('Authorization', 'Bearer ${credential:T}')
    expect(errors(draft({ headers: [saved] }))).toEqual([])
    expect(errors(draft({ headers: [{ ...saved, replacing: true }] }))).toEqual(['header-value-required'])
  })
})

describe('secret headers', () => {
  it('defaults Authorization and key, token, or secret names to secret', () => {
    expect(['Authorization', 'X-Api-Key', 'X-Auth-Token', 'Client-Secret'].map(isSecretHeaderName)).toEqual([true, true, true, true])
    expect(['Accept', 'X-Workspace'].map(isSecretHeaderName)).toEqual([false, false])
  })

  it('builds upper-snake credential references the store accepts', () => {
    expect(credentialRefOf('my-app', 'Authorization')).toBe('MCP_MY_APP_AUTHORIZATION')
    expect(credentialRefOf('9', 'X-Api-Key')).toBe('MCP_9_X_API_KEY')
  })

  it('keeps the Bearer prefix outside the template and stores only the token', () => {
    const plan = planOf(draft({ headers: [{ ...blankHeader(), name: 'Authorization', value: 'Bearer abc123', secret: true }] }))
    expect(plan.headers).toEqual({ Authorization: 'Bearer ${credential:MCP_APP_AUTHORIZATION}' })
    expect(plan.credentials).toEqual([{ ref: 'MCP_APP_AUTHORIZATION', value: 'abc123' }])
    expect(JSON.stringify(plan.headers)).not.toContain('abc123')
  })

  it('wraps a bare secret value and leaves plain headers as typed', () => {
    const plan = planOf(draft({ headers: [
      { ...blankHeader(), name: 'X-Api-Key', value: 'k-1', secret: true },
      { ...blankHeader(), name: 'X-Workspace', value: 'team' },
    ] }))
    expect(plan.headers).toEqual({ 'X-Api-Key': '${credential:MCP_APP_X_API_KEY}', 'X-Workspace': 'team' })
    expect(plan.credentials).toEqual([{ ref: 'MCP_APP_X_API_KEY', value: 'k-1' }])
  })

  it('replaces a saved secret under its existing reference', () => {
    const saved = { ...headerDraftOf('Authorization', 'Bearer ${credential:OLD_REF}'), replacing: true, value: 'Bearer new' }
    const plan = planOf(draft({ headers: [saved] }))
    expect(plan.headers).toEqual({ Authorization: 'Bearer ${credential:OLD_REF}' })
    expect(plan.credentials).toEqual([{ ref: 'OLD_REF', value: 'new' }])
  })

  it('writes an untouched saved secret back unchanged and never exposes it in the draft', () => {
    const seeded = draftOf({ name: 'app', url: 'https://x.example', headers: { Authorization: 'Bearer plain-legacy' } })
    expect(seeded.headers[0]).toMatchObject({ stored: true, value: '' })
    expect(planOf(seeded).headers).toEqual({ Authorization: 'Bearer plain-legacy' })
    expect(planOf(seeded).credentials).toEqual([])
  })
})

describe('ops', () => {
  it('builds add, edit, and delete writes addressed to servers.<name>', () => {
    const plan = planOf(draft({ headers: [{ ...blankHeader(), name: 'X-Workspace', value: 'team' }] }))
    expect(addOps(plan)).toEqual([{
      op: 'set', path: ['servers', 'app'],
      value: { transport: 'streamable-http', url: 'https://x.example/mcp', headers: { 'X-Workspace': 'team' }, enabled: true },
    }])
    expect(editOps(plan).map(op => op.path)).toEqual([['servers', 'app', 'url'], ['servers', 'app', 'headers']])
    expect(deleteOps('app')).toEqual([{ op: 'unset', path: ['servers', 'app'] }])
  })
})

describe('parseImport', () => {
  const parse = (value: unknown) => parseImport(JSON.stringify(value), taken)

  it('rejects text that is not JSON or holds no servers', () => {
    expect(parseImport('{', taken)).toEqual({ ok: false, reason: 'json' })
    expect(parse({ servers: {} })).toEqual({ ok: false, reason: 'no-servers' })
    expect(parse({ mcpServers: {} })).toEqual({ ok: false, reason: 'no-servers' })
  })

  it('skips command servers and names in use, and adds remote ones', () => {
    const result = parse({ mcpServers: {
      local: { command: 'npx', args: ['-y', 'pkg'], env: { TOKEN: 'x' } },
      notion: { url: 'https://n.example/mcp' },
      remote: { url: 'https://r.example/mcp', headers: { Authorization: 'Bearer abc' } },
    } })
    if (!result.ok) throw new Error('expected entries')
    expect(result.entries.map(entry => [entry.name, entry.status, 'reason' in entry ? entry.reason : undefined])).toEqual([
      ['local', 'skipped', 'local-command'],
      ['notion', 'skipped', 'exists'],
      ['remote', 'add', undefined],
    ])
    const added = result.entries[2]
    expect(added?.status === 'add' && planOf(added.draft).headers).toEqual({ Authorization: 'Bearer ${credential:MCP_REMOTE_AUTHORIZATION}' })
  })

  it('flags invalid remote entries', () => {
    const result = parse({ mcpServers: {
      'bad name': { url: 'https://a.example' },
      nourl: {},
      ftp: { url: 'ftp://a.example' },
      sse: { type: 'sse', url: 'https://a.example/sse' },
      headers: { url: 'https://a.example', headers: { A: 1 } },
      shape: 'text',
    } })
    if (!result.ok) throw new Error('expected entries')
    expect(result.entries.map(entry => entry.status === 'invalid' ? entry.reason : entry.status)).toEqual([
      'name', 'url', 'url', 'transport', 'headers', 'shape',
    ])
  })

  it('keeps a credential template as written and does not store it again', () => {
    const result = parse({ mcpServers: { app: { url: 'https://a.example', headers: { Authorization: 'Bearer ${credential:T}' } } } })
    if (!result.ok) throw new Error('expected entries')
    const entry = result.entries[0]
    if (entry?.status !== 'add') throw new Error('expected add')
    const plan = planOf(entry.draft)
    expect(plan.headers).toEqual({ Authorization: 'Bearer ${credential:T}' })
    expect(plan.credentials).toEqual([])
  })

  it('treats a repeated name inside the document as taken after its first use', () => {
    const result = parseImport('{"mcpServers":{"a":{"url":"https://a.example"}}}', new Set(['a']))
    expect(result).toMatchObject({ ok: true, entries: [{ status: 'skipped', reason: 'exists' }] })
  })
})
