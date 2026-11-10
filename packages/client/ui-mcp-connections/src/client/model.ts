/**
 * Pure model of the MCP connections page: reading servers from the redacted
 * settings view, validating a form draft, parsing a Claude-Desktop-style
 * `mcpServers` document, and building path ops that never restate a secret
 * the browser has not been given.
 */

import type { SettingsNamespaceView, SettingsPathOpView } from '@deepseek-ai/dsh-api-remotes/client'

/** Settings namespace: the profile entry id of this package's Host half. */
export const MCP_SETTINGS_NS = 'ui-mcp-connections'

/** Valid server name; mirrors the Host schema and the mcp-client `serverName`. */
export const NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/

/** Transport of a server. */
export type Transport = 'stdio' | 'streamable-http'

/** One server as the browser knows it: secret values are never present, only their keys. */
export interface ServerRecord {
  /** Position in the Host list; path ops address it by this index. */
  index: number
  name: string
  enabled: boolean
  transport: Transport
  command: string
  args: readonly string[]
  cwd: string
  url: string
  /** Names of the environment variables that hold a value on the Host. */
  envKeys: readonly string[]
  /** Names of the headers that hold a value on the Host. */
  headerKeys: readonly string[]
}

/** One key/value row of the form; `stored` rows keep the Host's value until a new one is typed. */
export interface PairDraft {
  key: string
  /** Newly typed value; empty on a stored row means "keep the stored value". */
  value: string
  /** The key already holds a value on the Host. */
  stored: boolean
}

/** Form state of the add/edit dialog. */
export interface ServerDraft {
  name: string
  transport: Transport
  command: string
  /** One argument per line. */
  argsText: string
  cwd: string
  url: string
  env: readonly PairDraft[]
  headers: readonly PairDraft[]
}

/** Validation failure codes the form maps to localized text. */
export type DraftError =
  | 'name-required' | 'name-pattern' | 'name-taken' | 'command-required' | 'url-required' | 'url-invalid'
  | 'pair-key-required' | 'pair-key-duplicate'

/** A validation failure and the field that shows it. */
export interface DraftIssue {
  field: 'name' | 'command' | 'url' | 'env' | 'headers'
  error: DraftError
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringOf(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/**
 * Read the server list from the redacted namespace view.
 * @param view - the entry's view; secret values are absent, secret keys come from its `secrets` sidecar.
 * @returns the servers in Host order.
 */
export function serversOf(view: SettingsNamespaceView): ServerRecord[] {
  const value: unknown = view.value
  const servers = isRecord(value) ? value['servers'] : undefined
  const list: unknown[] = Array.isArray(servers) ? servers : []
  const secretKeys = (index: number, field: 'env' | 'headers'): string[] => view.secrets.flatMap(secret => (
    secret.set && secret.path.length === 4 && secret.path[0] === 'servers' && secret.path[1] === String(index)
      && secret.path[2] === field ? [secret.path[3] as string] : []
  ))
  return list.flatMap((entry, index) => {
    if (!isRecord(entry) || typeof entry['name'] !== 'string') return []
    const rawArgs: unknown[] = Array.isArray(entry['args']) ? entry['args'] : []
    const args = rawArgs.filter((item): item is string => typeof item === 'string')
    return [{
      index,
      name: entry['name'],
      enabled: entry['enabled'] !== false,
      transport: entry['transport'] === 'streamable-http' ? 'streamable-http' : 'stdio',
      command: stringOf(entry['command']),
      args,
      cwd: stringOf(entry['cwd']),
      url: stringOf(entry['url']),
      envKeys: secretKeys(index, 'env'),
      headerKeys: secretKeys(index, 'headers'),
    } satisfies ServerRecord]
  })
}

/**
 * Seed the form.
 * @param record - the server being edited; omit for a new server.
 * @returns the draft with every stored secret shown as a keyed, valueless row.
 */
export function draftOf(record?: ServerRecord): ServerDraft {
  if (record === undefined) {
    return { name: '', transport: 'stdio', command: '', argsText: '', cwd: '', url: '', env: [], headers: [] }
  }
  const stored = (keys: readonly string[]): PairDraft[] => keys.map(key => ({ key, value: '', stored: true }))
  return {
    name: record.name,
    transport: record.transport,
    command: record.command,
    argsText: record.args.join('\n'),
    cwd: record.cwd,
    url: record.url,
    env: stored(record.envKeys),
    headers: stored(record.headerKeys),
  }
}

/**
 * Split the argument box into arguments.
 * @param text - one argument per line.
 * @returns the non-empty lines, each trimmed of line-end whitespace only.
 */
export function argsOf(text: string): string[] {
  return text.split(/\r?\n/u).map(line => line.replace(/\s+$/u, '')).filter(line => line.length > 0)
}

function pairIssues(field: 'env' | 'headers', pairs: readonly PairDraft[]): DraftIssue[] {
  const issues: DraftIssue[] = []
  const seen = new Set<string>()
  for (const pair of pairs) {
    const key = pair.key.trim()
    if (key === '') {
      // A blank row with no value is an unfinished row, not an error.
      if (pair.value !== '') issues.push({ field, error: 'pair-key-required' })
      continue
    }
    if (seen.has(key)) issues.push({ field, error: 'pair-key-duplicate' })
    seen.add(key)
  }
  return issues
}

/**
 * Validate a draft.
 * @param draft - form state.
 * @param taken - names of the other servers.
 * @returns every failure; empty when the draft can be saved.
 */
export function validateDraft(draft: ServerDraft, taken: ReadonlySet<string>): DraftIssue[] {
  const issues: DraftIssue[] = []
  if (draft.name === '') issues.push({ field: 'name', error: 'name-required' })
  else if (!NAME_PATTERN.test(draft.name)) issues.push({ field: 'name', error: 'name-pattern' })
  else if (taken.has(draft.name)) issues.push({ field: 'name', error: 'name-taken' })
  if (draft.transport === 'stdio') {
    if (draft.command.trim() === '') issues.push({ field: 'command', error: 'command-required' })
    issues.push(...pairIssues('env', draft.env))
  } else {
    if (draft.url.trim() === '') issues.push({ field: 'url', error: 'url-required' })
    else if (!URL.canParse(draft.url.trim())) issues.push({ field: 'url', error: 'url-invalid' })
    issues.push(...pairIssues('headers', draft.headers))
  }
  return issues
}

/** Value of a new server as written to the Host list. */
export interface NewServer {
  name: string
  [field: string]: string | boolean | string[] | Record<string, string>
}

function valuesOf(pairs: readonly PairDraft[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const pair of pairs) {
    const key = pair.key.trim()
    if (key !== '' && pair.value !== '') result[key] = pair.value
  }
  return result
}

/**
 * Build the whole value of a new server.
 * @param draft - a validated draft.
 * @returns the server with only the fields its transport uses.
 */
export function newServerOf(draft: ServerDraft): NewServer {
  const common = { name: draft.name, enabled: true, transport: draft.transport }
  return draft.transport === 'stdio'
    ? { ...common, command: draft.command.trim(), args: argsOf(draft.argsText), cwd: draft.cwd.trim(), env: valuesOf(draft.env) }
    : { ...common, url: draft.url.trim(), headers: valuesOf(draft.headers) }
}

/**
 * Append servers.
 * @param count - current length of the Host list.
 * @param servers - values to append, in order.
 * @returns one `set` op per server at the next free index.
 */
export function appendOps(count: number, servers: readonly NewServer[]): SettingsPathOpView[] {
  return servers.map((server, offset) => ({ op: 'set', path: ['servers', String(count + offset)], value: server }))
}

function pairOps(
  index: number, field: 'env' | 'headers', storedKeys: readonly string[], pairs: readonly PairDraft[],
): SettingsPathOpView[] {
  const ops: SettingsPathOpView[] = []
  const kept = new Set<string>()
  for (const pair of pairs) {
    const key = pair.key.trim()
    if (key === '') continue
    kept.add(key)
    // An untouched stored secret is neither read nor restated.
    if (pair.value !== '') ops.push({ op: 'set', path: ['servers', String(index), field, key], value: pair.value })
  }
  for (const key of storedKeys) {
    if (!kept.has(key)) ops.push({ op: 'unset', path: ['servers', String(index), field, key] })
  }
  return ops
}

/**
 * Edit one server by touching only the fields that changed.
 * @param record - the server as last read.
 * @param draft - the validated form state.
 * @returns path ops; empty when nothing changed.
 */
export function editOps(record: ServerRecord, draft: ServerDraft): SettingsPathOpView[] {
  const at = (field: string): string[] => ['servers', String(record.index), field]
  const ops: SettingsPathOpView[] = []
  if (draft.name !== record.name) ops.push({ op: 'set', path: at('name'), value: draft.name })
  if (draft.transport !== record.transport) ops.push({ op: 'set', path: at('transport'), value: draft.transport })
  if (draft.transport === 'stdio') {
    const command = draft.command.trim()
    if (command !== record.command) ops.push({ op: 'set', path: at('command'), value: command })
    const args = argsOf(draft.argsText)
    if (args.join('\n') !== record.args.join('\n')) ops.push({ op: 'set', path: at('args'), value: args })
    const cwd = draft.cwd.trim()
    if (cwd !== record.cwd) ops.push({ op: 'set', path: at('cwd'), value: cwd })
    ops.push(...pairOps(record.index, 'env', record.envKeys, draft.env))
  } else {
    const url = draft.url.trim()
    if (url !== record.url) ops.push({ op: 'set', path: at('url'), value: url })
    ops.push(...pairOps(record.index, 'headers', record.headerKeys, draft.headers))
  }
  return ops
}

/**
 * Switch one server on or off.
 * @param index - Host list position.
 * @param enabled - requested state.
 * @returns the single path op.
 */
export function enabledOps(index: number, enabled: boolean): SettingsPathOpView[] {
  return [{ op: 'set', path: ['servers', String(index), 'enabled'], value: enabled }]
}

/**
 * Remove one server.
 * @param index - Host list position.
 * @returns the single path op; later servers shift down by one.
 */
export function removeOps(index: number): SettingsPathOpView[] {
  return [{ op: 'unset', path: ['servers', String(index)] }]
}

/** Why one imported entry was refused. */
export type ImportInvalid = 'name' | 'transport' | 'fields'

/** Result of reading an import document. */
export type ImportResult =
  | { ok: false; reason: 'json' | 'shape' | 'empty' }
  | {
    ok: true
    /** Servers that will be added. */
    add: NewServer[]
    /** Names already configured; left untouched. */
    skipped: string[]
    /** Entries that cannot be used, with the reason. */
    invalid: { name: string; reason: ImportInvalid }[]
  }

function stringList(value: unknown): string[] | undefined {
  if (value === undefined) return []
  return Array.isArray(value) && value.every((item): item is string => typeof item === 'string') ? value : undefined
}

function stringMap(value: unknown): Record<string, string> | undefined {
  if (value === undefined) return {}
  if (!isRecord(value)) return undefined
  const result: Record<string, string> = {}
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry !== 'string') return undefined
    result[key] = entry
  }
  return result
}

function importedServer(name: string, entry: unknown): NewServer | ImportInvalid {
  if (!NAME_PATTERN.test(name)) return 'name'
  if (!isRecord(entry)) return 'fields'
  const type = entry['type']
  if (type !== undefined && type !== 'stdio' && type !== 'http' && type !== 'streamable-http') return 'transport'
  const remote = type === 'http' || type === 'streamable-http' || (type === undefined && entry['url'] !== undefined)
  if (remote) {
    const headers = stringMap(entry['headers'])
    const url = entry['url']
    if (typeof url !== 'string' || url.trim() === '' || headers === undefined) return 'fields'
    return { name, enabled: true, transport: 'streamable-http', url: url.trim(), headers }
  }
  const command = entry['command']
  const args = stringList(entry['args'])
  const env = stringMap(entry['env'])
  const cwd = entry['cwd']
  if (typeof command !== 'string' || command.trim() === '' || args === undefined || env === undefined) return 'fields'
  if (cwd !== undefined && typeof cwd !== 'string') return 'fields'
  return { name, enabled: true, transport: 'stdio', command: command.trim(), args, cwd: cwd ?? '', env }
}

/**
 * Read a pasted `mcpServers` document (or its bare inner object).
 * @param text - the pasted JSON.
 * @param existing - names already configured.
 * @returns the servers to add, the names skipped as already configured, and the unusable entries.
 */
export function parseImport(text: string, existing: ReadonlySet<string>): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    // The parser's message can quote the pasted text, which may hold secrets; only the outcome is reported.
    return { ok: false, reason: 'json' }
  }
  if (!isRecord(parsed)) return { ok: false, reason: 'shape' }
  const inner = parsed['mcpServers'] === undefined ? parsed : parsed['mcpServers']
  if (!isRecord(inner)) return { ok: false, reason: 'shape' }
  const entries = Object.entries(inner)
  if (entries.length === 0) return { ok: false, reason: 'empty' }
  const add: NewServer[] = []
  const skipped: string[] = []
  const invalid: { name: string; reason: ImportInvalid }[] = []
  for (const [name, entry] of entries) {
    if (existing.has(name)) {
      skipped.push(name)
      continue
    }
    const server = importedServer(name, entry)
    if (typeof server === 'string') invalid.push({ name, reason: server })
    else add.push(server)
  }
  return { ok: true, add, skipped, invalid }
}
