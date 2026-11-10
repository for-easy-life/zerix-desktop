/** Import parser, validation and mutate-op builders of the MCP connections page. */
import { describe, expect, it } from 'vitest'
import type { SettingsNamespaceView } from '@deepseek-ai/dsh-api-remotes/client'
import { en, zh } from '../src/client/locales.ts'
import { indonesianMcp } from '../src/client/locale-id.ts'
import {
  appendOps, argsOf, draftOf, editOps, enabledOps, newServerOf, parseImport, removeOps, serversOf, validateDraft,
} from '../src/client/model.ts'
import type { ServerDraft, ServerRecord } from '../src/client/model.ts'

function view(servers: unknown[], secrets: { path: string[]; set: boolean }[] = []): SettingsNamespaceView {
  return {
    autoGenerate: true, ns: 'ui-mcp-connections', schema: {}, value: { servers }, applies: 'live', secrets, revision: 3,
  } as SettingsNamespaceView
}

const record: ServerRecord = {
  index: 1, name: 'files', enabled: true, transport: 'stdio', command: 'npx', args: ['-y', 'srv'], cwd: '',
  url: '', envKeys: ['TOKEN'], headerKeys: [],
}

describe('dictionaries', () => {
  it('keep the same keys in every language', () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort())
    expect(Object.keys(indonesianMcp).sort()).toEqual(Object.keys(en).sort())
  })
})

describe('serversOf', () => {
  it('reads servers and takes secret keys from the sidecar only where set', () => {
    const servers = serversOf(view(
      [
        { name: 'files', command: 'npx', args: ['-y', 'srv', 1], env: {} },
        { name: 'web', enabled: false, transport: 'streamable-http', url: 'https://h/mcp', headers: {} },
        { nope: true },
      ],
      [
        { path: ['servers', '0', 'env', 'TOKEN'], set: true },
        { path: ['servers', '0', 'env', 'GONE'], set: false },
        { path: ['servers', '1', 'headers', 'Authorization'], set: true },
      ],
    ))
    expect(servers).toEqual([
      {
        index: 0, name: 'files', enabled: true, transport: 'stdio', command: 'npx', args: ['-y', 'srv'], cwd: '', url: '',
        envKeys: ['TOKEN'], headerKeys: [],
      },
      {
        index: 1, name: 'web', enabled: false, transport: 'streamable-http', command: '', args: [], cwd: '', url: 'https://h/mcp',
        envKeys: [], headerKeys: ['Authorization'],
      },
    ])
  })

  it('treats a missing list as empty', () => {
    expect(serversOf({ ...view([]), value: {} })).toEqual([])
  })
})

describe('validateDraft', () => {
  const base: ServerDraft = { ...draftOf(), name: 'files', command: 'npx' }
  const taken = new Set(['web'])

  it('accepts a complete stdio draft and an http draft', () => {
    expect(validateDraft(base, taken)).toEqual([])
    expect(validateDraft({ ...base, transport: 'streamable-http', url: 'https://h/mcp' }, taken)).toEqual([])
  })

  it('reports name problems', () => {
    expect(validateDraft({ ...base, name: '' }, taken)[0]?.error).toBe('name-required')
    expect(validateDraft({ ...base, name: 'a b' }, taken)[0]?.error).toBe('name-pattern')
    expect(validateDraft({ ...base, name: 'x'.repeat(33) }, taken)[0]?.error).toBe('name-pattern')
    expect(validateDraft({ ...base, name: 'web' }, taken)[0]?.error).toBe('name-taken')
  })

  it('requires the field of the chosen transport', () => {
    expect(validateDraft({ ...base, command: ' ' }, taken)[0]?.error).toBe('command-required')
    expect(validateDraft({ ...base, transport: 'streamable-http' }, taken)[0]?.error).toBe('url-required')
    expect(validateDraft({ ...base, transport: 'streamable-http', url: 'nope' }, taken)[0]?.error).toBe('url-invalid')
  })

  it('rejects a value without a key and a repeated key, but ignores a blank row', () => {
    const pair = (key: string, value: string) => ({ key, value, stored: false })
    expect(validateDraft({ ...base, env: [pair('', 'v')] }, taken)[0]?.error).toBe('pair-key-required')
    expect(validateDraft({ ...base, env: [pair('A', '1'), pair('A', '2')] }, taken)[0]?.error).toBe('pair-key-duplicate')
    expect(validateDraft({ ...base, env: [pair('', '')] }, taken)).toEqual([])
    expect(validateDraft({ ...base, transport: 'streamable-http', url: 'https://h', headers: [pair('', 'v')] }, taken)[0]?.field).toBe('headers')
  })
})

describe('op builders', () => {
  it('splits arguments one per line', () => {
    expect(argsOf('-y\r\n  srv  \n\n')).toEqual(['-y', '  srv'])
  })

  it('builds a whole new stdio or http server and appends at the next indexes', () => {
    const stdio = newServerOf({ ...draftOf(), name: 'a', command: ' npx ', argsText: '-y\nsrv', env: [{ key: 'K', value: 'v', stored: false }, { key: 'E', value: '', stored: false }] })
    expect(stdio).toEqual({ name: 'a', enabled: true, transport: 'stdio', command: 'npx', args: ['-y', 'srv'], cwd: '', env: { K: 'v' } })
    const http = newServerOf({ ...draftOf(), name: 'b', transport: 'streamable-http', url: ' https://h/mcp ', headers: [{ key: 'A', value: 'x', stored: false }] })
    expect(http).toEqual({ name: 'b', enabled: true, transport: 'streamable-http', url: 'https://h/mcp', headers: { A: 'x' } })
    expect(appendOps(2, [stdio, http])).toEqual([
      { op: 'set', path: ['servers', '2'], value: stdio },
      { op: 'set', path: ['servers', '3'], value: http },
    ])
  })

  it('does not restate an untouched secret or an unchanged field', () => {
    expect(editOps(record, draftOf(record))).toEqual([])
  })

  it('writes a secret only when a new value is typed and unsets removed keys', () => {
    const typed = { ...draftOf(record), env: [{ key: 'TOKEN', value: 'new', stored: true }, { key: 'EXTRA', value: 'x', stored: false }] }
    expect(editOps(record, typed)).toEqual([
      { op: 'set', path: ['servers', '1', 'env', 'TOKEN'], value: 'new' },
      { op: 'set', path: ['servers', '1', 'env', 'EXTRA'], value: 'x' },
    ])
    expect(editOps(record, { ...draftOf(record), env: [] })).toEqual([
      { op: 'unset', path: ['servers', '1', 'env', 'TOKEN'] },
    ])
  })

  it('writes only the changed fields of the chosen transport', () => {
    const changed = { ...draftOf(record), name: 'renamed', command: 'node', argsText: 'a', cwd: '/w' }
    expect(editOps(record, changed)).toEqual([
      { op: 'set', path: ['servers', '1', 'name'], value: 'renamed' },
      { op: 'set', path: ['servers', '1', 'command'], value: 'node' },
      { op: 'set', path: ['servers', '1', 'args'], value: ['a'] },
      { op: 'set', path: ['servers', '1', 'cwd'], value: '/w' },
    ])
    const http = { ...draftOf(record), transport: 'streamable-http' as const, url: 'https://h', env: [] }
    expect(editOps(record, http)).toEqual([
      { op: 'set', path: ['servers', '1', 'transport'], value: 'streamable-http' },
      { op: 'set', path: ['servers', '1', 'url'], value: 'https://h' },
    ])
    const remote: ServerRecord = { ...record, transport: 'streamable-http', url: 'https://h', headerKeys: ['A'] }
    expect(editOps(remote, { ...draftOf(remote), url: 'https://i' })).toEqual([
      { op: 'set', path: ['servers', '1', 'url'], value: 'https://i' },
    ])
  })

  it('builds enable and remove ops', () => {
    expect(enabledOps(4, false)).toEqual([{ op: 'set', path: ['servers', '4', 'enabled'], value: false }])
    expect(removeOps(4)).toEqual([{ op: 'unset', path: ['servers', '4'] }])
  })
})

describe('parseImport', () => {
  const none = new Set<string>()

  it('accepts stdio, bare http, typed http and streamable-http entries', () => {
    const doc = {
      mcpServers: {
        fs: { command: 'npx', args: ['-y', 'srv'], env: { K: 'v' }, cwd: '/w' },
        bare: { url: 'https://a/mcp', headers: { A: 'b' } },
        typed: { type: 'http', url: 'https://b/mcp' },
        stream: { type: 'streamable-http', url: 'https://c/mcp' },
        explicit: { type: 'stdio', command: 'node' },
      },
    }
    const result = parseImport(JSON.stringify(doc), none)
    expect(result).toEqual({
      ok: true,
      skipped: [],
      invalid: [],
      add: [
        { name: 'fs', enabled: true, transport: 'stdio', command: 'npx', args: ['-y', 'srv'], cwd: '/w', env: { K: 'v' } },
        { name: 'bare', enabled: true, transport: 'streamable-http', url: 'https://a/mcp', headers: { A: 'b' } },
        { name: 'typed', enabled: true, transport: 'streamable-http', url: 'https://b/mcp', headers: {} },
        { name: 'stream', enabled: true, transport: 'streamable-http', url: 'https://c/mcp', headers: {} },
        { name: 'explicit', enabled: true, transport: 'stdio', command: 'node', args: [], cwd: '', env: {} },
      ],
    })
  })

  it('accepts the bare inner object', () => {
    const result = parseImport('{"fs":{"command":"npx"}}', none)
    expect(result.ok && result.add.map(server => server['name'])).toEqual(['fs'])
  })

  it('skips names that already exist and reports them', () => {
    const result = parseImport('{"mcpServers":{"fs":{"command":"a"},"new":{"command":"b"}}}', new Set(['fs']))
    expect(result).toMatchObject({ ok: true, skipped: ['fs'] })
    expect(result.ok && result.add.map(server => server['name'])).toEqual(['new'])
  })

  it('reports invalid entries without failing the document', () => {
    const result = parseImport(JSON.stringify({
      mcpServers: {
        'bad name': { command: 'x' },
        sse: { type: 'sse', url: 'https://h' },
        empty: {},
        args: { command: 'x', args: [1] },
        env: { command: 'x', env: { K: 1 } },
        cwd: { command: 'x', cwd: 1 },
        url: { url: '' },
        headers: { url: 'https://h', headers: [] },
        notObject: 'x',
        ok: { command: 'x' },
      },
    }), none)
    expect(result).toMatchObject({
      ok: true,
      invalid: [
        { name: 'bad name', reason: 'name' },
        { name: 'sse', reason: 'transport' },
        { name: 'empty', reason: 'fields' },
        { name: 'args', reason: 'fields' },
        { name: 'env', reason: 'fields' },
        { name: 'cwd', reason: 'fields' },
        { name: 'url', reason: 'fields' },
        { name: 'headers', reason: 'fields' },
        { name: 'notObject', reason: 'fields' },
      ],
    })
    expect(result.ok && result.add).toHaveLength(1)
  })

  it('refuses invalid JSON without echoing the text', () => {
    expect(parseImport('{"token": "s3cret"', none)).toEqual({ ok: false, reason: 'json' })
  })

  it('refuses documents that are not a server map', () => {
    expect(parseImport('[]', none)).toEqual({ ok: false, reason: 'shape' })
    expect(parseImport('{"mcpServers":[]}', none)).toEqual({ ok: false, reason: 'shape' })
    expect(parseImport('{"mcpServers":{}}', none)).toEqual({ ok: false, reason: 'empty' })
  })
})
