/**
 * Pure secret redaction for exported Session-log text: exact known values
 * first, then generic credential patterns as a best-effort safety net.
 * @module @deepseek-ai/dsh-session-log-redact/redact
 */

import type { CredentialProvider } from '@deepseek-ai/dsh-credentials'

/** Replacement written in place of every redacted value. */
export const REDACTED = '[REDACTED]'

/** Exact values shorter than this many characters are ignored (too likely to match ordinary text). */
export const MIN_SECRET_LENGTH = 8

/** The credential-store surface redaction reads; every `CredentialProvider` satisfies it. */
export type SecretSource = Pick<CredentialProvider, 'listRefs' | 'resolve' | 'listRecords' | 'readRecord'>

/** Key names that mark a value as secret: `*_KEY`, `*_TOKEN`, `*_SECRET`, `password`, `token`, `secret`. */
const SECRET_KEY = String.raw`[\w.-]*(?:_key|_token|_secret|password|token|secret)`

/** JSON member whose key looks secret and whose value is a string (the value is group 2). */
const JSON_MEMBER = new RegExp(String.raw`("${SECRET_KEY}"[ \t]*:[ \t]*")((?:[^"\\]|\\.)+)(")`, 'gi')

/** YAML, env, or stringified-JSON assignment inside text (the value is group 2). */
const ASSIGNMENT = new RegExp(
  String.raw`\b(${SECRET_KEY}(?:\\"|')?[ \t]*[:=][ \t]*(?:\\"|["'])?)(?!\[REDACTED\])([^\s"'\\,;]{6,})`,
  'gi',
)

/** `Bearer <token>`; the token must be long and contain a digit so prose such as "bearer authentication" stays. */
const BEARER = /(\bBearer\s+)(?=[a-z0-9._~+/=-]*\d)[a-z0-9._~+/=-]{16,}/gi

/** `sk-…` style API keys, including `sk-ant-` and `sk-proj-` variants. */
const SK_KEY = /\bsk-[A-Za-z0-9_-]{16,}/g

/**
 * Collect every string leaf of a JSON-like value.
 * @param value - any parsed JSON value.
 * @param into - receives the leaves.
 */
export function collectStringLeaves(value: unknown, into: Set<string>): void {
  if (typeof value === 'string') {
    into.add(value)
  } else if (Array.isArray(value)) {
    for (const item of value) collectStringLeaves(item, into)
  } else if (typeof value === 'object' && value !== null) {
    for (const item of Object.values(value)) collectStringLeaves(item, into)
  }
}

/**
 * Collect the secret values the credential store holds: every reference value
 * and every string leaf of every record.
 * @param source - the credential store.
 * @returns the distinct values of at least {@link MIN_SECRET_LENGTH} characters.
 */
export async function collectSecretValues(source: SecretSource): Promise<Set<string>> {
  const leaves = new Set<string>()
  for (const ref of await source.listRefs()) {
    const resolved = await source.resolve(ref)
    if (resolved !== undefined) leaves.add(resolved.value)
  }
  for (const entry of await source.listRecords()) {
    collectStringLeaves(await source.readRecord(entry.key), leaves)
  }
  return new Set([...leaves].filter(value => value.length >= MIN_SECRET_LENGTH))
}

/**
 * Build a redactor for complete JSONL (or plain) text. The JSON-escaped form
 * of each secret is the needle: it equals the raw form when the value needs no
 * escaping and is what a JSONL line holds otherwise, and a replacement inside
 * a JSON string never breaks the line.
 * @param secrets - exact secret values; values shorter than {@link MIN_SECRET_LENGTH} are ignored.
 * @returns a function replacing secrets line by line.
 */
export function createRedactor(secrets: Iterable<string>): (text: string) => string {
  const needles = [...new Set(secrets)]
    .filter(value => value.length >= MIN_SECRET_LENGTH)
    .map(value => JSON.stringify(value).slice(1, -1))
    .sort((a, b) => b.length - a.length)
  const redactLine = (line: string): string => {
    let out = line
    for (const needle of needles) out = out.split(needle).join(REDACTED)
    return out
      .replace(JSON_MEMBER, (_all, head: string, value: string, tail: string) =>
        value === REDACTED ? head + value + tail : head + REDACTED + tail)
      .replace(ASSIGNMENT, (_all, head: string) => head + REDACTED)
      .replace(BEARER, (_all, head: string) => head + REDACTED)
      .replace(SK_KEY, REDACTED)
  }
  return text => text.split('\n').map(redactLine).join('\n')
}
