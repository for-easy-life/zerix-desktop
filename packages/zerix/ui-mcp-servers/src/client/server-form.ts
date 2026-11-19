/**
 * Pure model of the add, edit, and import forms. Only `streamable-http`
 * servers can be authored here. A header value marked secret never reaches the
 * settings document: it goes to the credentials store under a generated
 * reference and the entry keeps a `${credential:REF}` template.
 */

import type { SettingsPathOpView } from '@deepseek-ai/dsh-api-remotes/client'

/** Valid server name; mirrors `SERVER_NAME_PATTERN` of mcp-client (`mcp__<name>__<tool>` budget). */
export const NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/u

/** Credential reference syntax of the credentials store. */
const REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/u

/** HTTP header field-name token (RFC 9110). */
const HEADER_NAME_PATTERN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/u

const SECRET_NAME_PATTERN = /authorization|key|token|secret|password/iu
const CREDENTIAL_TEMPLATE = /\$\{credential:([A-Za-z_][A-Za-z0-9_]*)\}/u
const SCHEME_PREFIX = /^(Bearer|Basic|Token)\s+(\S[\s\S]*)$/iu

/** One header row of the form. */
export interface HeaderDraft {
  name: string
  /** Newly typed value. Empty on a stored secret row keeps the stored value. */
  value: string
  /** The value is written to the credentials store. */
  secret: boolean
  /** The row holds a secret already saved in the entry; its value is never shown. */
  stored: boolean
  /** A stored row whose value the user chose to replace. */
  replacing: boolean
  /** The entry's current value of a stored row, written back unchanged when not replaced. */
  original: string
}

/** Form state of the add and edit dialogs. */
export interface ServerDraft {
  name: string
  url: string
  headers: readonly HeaderDraft[]
}

/** Validation failure codes the form maps to localized text. */
export type DraftError =
  | 'name-required' | 'name-pattern' | 'name-taken' | 'url-required' | 'url-invalid'
  | 'header-name-required' | 'header-name-invalid' | 'header-name-duplicate' | 'header-value-required'

/** A validation failure and the field that shows it. */
export interface DraftIssue {
  field: 'name' | 'url' | 'headers'
  error: DraftError
}

/**
 * Decide whether a header value defaults to secret storage.
 * @param name - header name.
 * @returns true for `Authorization` and names containing key, token, secret, or password.
 */
export function isSecretHeaderName(name: string): boolean {
  return SECRET_NAME_PATTERN.test(name)
}

/**
 * Build the credential reference of a header.
 * @param server - server name.
 * @param header - header name.
 * @returns `MCP_<SERVER>_<HEADER>` in upper snake case, a valid credential reference.
 */
export function credentialRefOf(server: string, header: string): string {
  const part = (text: string): string => text.toUpperCase().replace(/[^A-Z0-9]+/gu, '_').replace(/^_+|_+$/gu, '')
  const ref = `MCP_${part(server)}_${part(header)}`
  return REF_PATTERN.test(ref) ? ref : `MCP_${part(server)}`
}

/**
 * Create one empty header row.
 * @returns a plain, unsaved row.
 */
export function blankHeader(): HeaderDraft {
  return { name: '', value: '', secret: false, stored: false, replacing: false, original: '' }
}

/**
 * Create a header row from a name and value as written in an existing entry.
 * @param name - header name.
 * @param value - header value, possibly holding a `${credential:REF}` template.
 * @returns a stored secret row for credential-backed or secret-named headers (value hidden), else a plain row.
 */
export function headerDraftOf(name: string, value: string): HeaderDraft {
  const secret = CREDENTIAL_TEMPLATE.test(value) || isSecretHeaderName(name)
  return { name, value: secret ? '' : value, secret, stored: secret, replacing: false, original: value }
}

/**
 * Seed the form.
 * @param entry - the existing entry's name, URL and headers; omit for a new server.
 * @returns the draft.
 */
export function draftOf(entry?: { name: string; url: string; headers: Readonly<Record<string, string>> }): ServerDraft {
  if (entry === undefined) return { name: '', url: '', headers: [] }
  return {
    name: entry.name,
    url: entry.url,
    headers: Object.entries(entry.headers).map(([name, value]) => headerDraftOf(name, value)),
  }
}

function urlIssue(url: string): DraftError | undefined {
  const text = url.trim()
  if (text === '') return 'url-required'
  try {
    const parsed = new URL(text)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? undefined : 'url-invalid'
  } catch (error) {
    // Unparsable text is the failure being reported; the parse error adds nothing.
    void error
    return 'url-invalid'
  }
}

/**
 * Validate a draft.
 * @param draft - form state.
 * @param taken - names of the other servers, plugin-registered ones included.
 * @returns every failure; empty when the draft can be saved.
 */
export function validateDraft(draft: ServerDraft, taken: ReadonlySet<string>): DraftIssue[] {
  const issues: DraftIssue[] = []
  const name = draft.name.trim()
  if (name === '') issues.push({ field: 'name', error: 'name-required' })
  else if (!NAME_PATTERN.test(name)) issues.push({ field: 'name', error: 'name-pattern' })
  else if (taken.has(name)) issues.push({ field: 'name', error: 'name-taken' })
  const url = urlIssue(draft.url)
  if (url !== undefined) issues.push({ field: 'url', error: url })
  const seen = new Set<string>()
  for (const header of draft.headers) {
    const key = header.name.trim()
    if (key === '') {
      if (header.value !== '') issues.push({ field: 'headers', error: 'header-name-required' })
      continue
    }
    if (!HEADER_NAME_PATTERN.test(key)) issues.push({ field: 'headers', error: 'header-name-invalid' })
    if (seen.has(key.toLowerCase())) issues.push({ field: 'headers', error: 'header-name-duplicate' })
    seen.add(key.toLowerCase())
    const keepsStored = header.stored && !header.replacing
    if (!keepsStored && header.value === '') issues.push({ field: 'headers', error: 'header-value-required' })
  }
  return issues
}

/** A secret to store before the entry is written. */
export interface CredentialWrite {
  ref: string
  value: string
}

/** The entry fields this form writes, and the credentials they reference. */
export interface ServerPlan {
  name: string
  url: string
  headers: Record<string, string>
  credentials: CredentialWrite[]
}

/**
 * Turn a validated draft into the entry to write.
 * @param draft - a draft that passed {@link validateDraft}.
 * @returns the entry fields, with each typed secret replaced by a `${credential:REF}` template
 * (a `Bearer`, `Basic`, or `Token` prefix stays outside the template), and the credentials to store.
 */
export function planOf(draft: ServerDraft): ServerPlan {
  const name = draft.name.trim()
  const headers: Record<string, string> = {}
  const credentials: CredentialWrite[] = []
  for (const header of draft.headers) {
    const key = header.name.trim()
    if (key === '') continue
    if (header.stored && !header.replacing) {
      headers[key] = header.original
      continue
    }
    if (!header.secret) {
      headers[key] = header.value
      continue
    }
    const existing = CREDENTIAL_TEMPLATE.exec(header.original)?.[1]
    const ref = existing ?? credentialRefOf(name, key)
    const scheme = SCHEME_PREFIX.exec(header.value)
    headers[key] = scheme === null ? `\${credential:${ref}}` : `${scheme[1] as string} \${credential:${ref}}`
    credentials.push({ ref, value: scheme === null ? header.value : scheme[2] as string })
  }
  return { name, url: draft.url.trim(), headers, credentials }
}

/**
 * Build the write that adds a server.
 * @param plan - the planned entry.
 * @returns one `set` op on `servers.<name>`.
 */
export function addOps(plan: ServerPlan): SettingsPathOpView[] {
  return [{
    op: 'set',
    path: ['servers', plan.name],
    value: { transport: 'streamable-http', url: plan.url, headers: plan.headers, enabled: true },
  }]
}

/**
 * Build the write that edits a server, leaving its other fields (timeouts, `enabled`) alone.
 * @param plan - the planned entry.
 * @returns `set` ops on `servers.<name>.url` and `servers.<name>.headers`.
 */
export function editOps(plan: ServerPlan): SettingsPathOpView[] {
  return [
    { op: 'set', path: ['servers', plan.name, 'url'], value: plan.url },
    { op: 'set', path: ['servers', plan.name, 'headers'], value: plan.headers },
  ]
}

/**
 * Build the write that removes a server.
 * @param name - the `servers` key.
 * @returns one `unset` op on `servers.<name>`.
 */
export function deleteOps(name: string): SettingsPathOpView[] {
  return [{ op: 'unset', path: ['servers', name] }]
}

/** Why an imported entry is not added. */
export type ImportReason = 'local-command' | 'exists' | 'name' | 'url' | 'headers' | 'transport' | 'shape'

/** One entry of a pasted document. */
export type ImportEntry =
  | { status: 'add'; name: string; draft: ServerDraft }
  | { status: 'skipped'; name: string; reason: 'local-command' | 'exists' }
  | { status: 'invalid'; name: string; reason: Exclude<ImportReason, 'local-command' | 'exists'> }

/** Result of parsing a pasted document. */
export type ImportResult =
  | { ok: true; entries: ImportEntry[] }
  | { ok: false; reason: 'json' | 'no-servers' }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function importHeaders(rawHeaders: Record<string, unknown>): HeaderDraft[] | undefined {
  const headers: HeaderDraft[] = []
  for (const [key, value] of Object.entries(rawHeaders)) {
    if (typeof value !== 'string' || value === '' || !HEADER_NAME_PATTERN.test(key)) return undefined
    // A credential template is kept as written; a plaintext secret is typed in and moves to the store.
    headers.push(CREDENTIAL_TEMPLATE.test(value)
      ? { ...headerDraftOf(key, value), stored: true }
      : { name: key, value, secret: isSecretHeaderName(key), stored: false, replacing: false, original: '' })
  }
  return headers
}

function importEntry(name: string, raw: unknown, existing: ReadonlySet<string>): ImportEntry {
  if (!isRecord(raw)) return { status: 'invalid', name, reason: 'shape' }
  if (raw['command'] !== undefined) return { status: 'skipped', name, reason: 'local-command' }
  if (!NAME_PATTERN.test(name)) return { status: 'invalid', name, reason: 'name' }
  if (existing.has(name)) return { status: 'skipped', name, reason: 'exists' }
  const type = raw['type'] ?? raw['transport']
  if (type !== undefined && type !== 'http' && type !== 'streamable-http' && type !== 'streamableHttp') {
    return { status: 'invalid', name, reason: 'transport' }
  }
  const url = typeof raw['url'] === 'string' ? raw['url'] : ''
  if (urlIssue(url) !== undefined) return { status: 'invalid', name, reason: 'url' }
  const rawHeaders = raw['headers'] ?? {}
  const headers = isRecord(rawHeaders) ? importHeaders(rawHeaders) : undefined
  if (headers === undefined) return { status: 'invalid', name, reason: 'headers' }
  return { status: 'add', name, draft: { name, url, headers } }
}

/**
 * Parse a pasted Claude-Desktop style `{ "mcpServers": { ... } }` document.
 * @param text - the pasted JSON.
 * @param existing - names already configured.
 * @returns one entry per server: addable, skipped (a local command server, or a name already in use), or invalid;
 * or a document-level failure.
 */
export function parseImport(text: string, existing: ReadonlySet<string>): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    // The syntax error position is not shown; the form reports that the text is not JSON.
    void error
    return { ok: false, reason: 'json' }
  }
  const servers = isRecord(parsed) ? parsed['mcpServers'] : undefined
  if (!isRecord(servers) || Object.keys(servers).length === 0) return { ok: false, reason: 'no-servers' }
  const seen = new Set(existing)
  const entries = Object.entries(servers).map(([name, raw]) => {
    const entry = importEntry(name, raw, seen)
    if (entry.status === 'add') seen.add(name)
    return entry
  })
  return { ok: true, entries }
}
