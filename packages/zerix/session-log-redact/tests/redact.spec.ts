import type { CredentialKey, CredentialRef } from '@deepseek-ai/dsh-credentials'
import { describe, expect, it } from 'vitest'
import {
  collectSecretValues,
  collectStringLeaves,
  createRedactor,
  REDACTED,
  type SecretSource,
} from '../src/index.ts'

const FAKE_KEY = 'fake-key-0123456789ABCDEF'

function jsonl(...events: unknown[]): string {
  return `${events.map(event => JSON.stringify(event)).join('\n')}\n`
}

function parseLines(text: string): unknown[] {
  return text.trimEnd().split('\n').map((line): unknown => JSON.parse(line))
}

describe('createRedactor exact values', () => {
  it('replaces a known value wherever it appears, including longer overlapping values first', () => {
    const redact = createRedactor([FAKE_KEY, `${FAKE_KEY}-extended`])
    expect(redact(`a ${FAKE_KEY} b ${FAKE_KEY}-extended c`)).toBe(`a ${REDACTED} b ${REDACTED} c`)
  })

  it('redacts the JSON-escaped form and keeps every JSONL line parseable', () => {
    const secret = 'fa"ke\\sec\nret-123456'
    const text = jsonl({ type: 'tool/result', output: `leaked ${secret} end` }, { type: 'turn/end' })
    expect(text).not.toContain(secret)
    const redacted = createRedactor([secret])(text)
    expect(redacted).not.toContain('sec\\nret')
    expect(parseLines(redacted)).toEqual([{ type: 'tool/result', output: `leaked ${REDACTED} end` }, { type: 'turn/end' }])
  })

  it('ignores values shorter than eight characters', () => {
    const redact = createRedactor(['short', '1234567'])
    expect(redact('short 1234567')).toBe('short 1234567')
  })
})

describe('createRedactor patterns', () => {
  const redact = createRedactor([])

  it('masks bearer tokens only', () => {
    expect(redact('Authorization: Bearer abcdefgh12345678ijkl')).toBe(`Authorization: Bearer ${REDACTED}`)
    expect(redact('{"h":"Bearer abcdefgh12345678ijkl"}')).toBe(`{"h":"Bearer ${REDACTED}"}`)
  })

  it('masks sk- style keys', () => {
    expect(redact('key sk-proj-abcdefghijklmnop1234 ok')).toBe(`key ${REDACTED} ok`)
  })

  it('masks the value of secret-looking YAML and env lines but not the key', () => {
    expect(redact('DEEPSEEK_API_KEY: fakevalue123456')).toBe(`DEEPSEEK_API_KEY: ${REDACTED}`)
    expect(redact('export GH_TOKEN=fakevalue123456')).toBe(`export GH_TOKEN=${REDACTED}`)
    expect(redact('db_secret = "fakevalue123456"')).toBe(`db_secret = "${REDACTED}"`)
    expect(redact('password: hunter22')).toBe(`password: ${REDACTED}`)
    expect(redact('token: fakevalue123456')).toBe(`token: ${REDACTED}`)
    expect(redact('secret: fakevalue123456')).toBe(`secret: ${REDACTED}`)
  })

  it('masks assignments inside a JSON string and JSON string members while keeping lines valid', () => {
    const text = jsonl(
      { output: 'refs:\n  DEEPSEEK_API_KEY: "fakevalue123456"\n  OTHER: 1' },
      { api_key: 'fakevalue123456', count: 3, max_token: 5, token: REDACTED },
      { payload: JSON.stringify({ client_secret: 'fakevalue123456' }) },
    )
    const redacted = redact(text)
    expect(redacted).not.toContain('fakevalue123456')
    expect(parseLines(redacted)).toEqual([
      { output: `refs:\n  DEEPSEEK_API_KEY: "${REDACTED}"\n  OTHER: 1` },
      { api_key: REDACTED, count: 3, max_token: 5, token: REDACTED },
      { payload: `{"client_secret":"${REDACTED}"}` },
    ])
  })

  it('leaves ordinary text alone', () => {
    const ordinary = [
      'The tokenizer used max_tokens: 100 and a key press.',
      'Bearer authentication is described in the docs; a bearer of news.',
      'Use the secret: ok? Mask-free sk-short value.',
      'password: 12345',
    ].join('\n')
    expect(redact(ordinary)).toBe(ordinary)
  })
})

describe('collectSecretValues', () => {
  const ref = (name: string): CredentialRef => name as CredentialRef
  const key = (name: string): CredentialKey => name as CredentialKey

  it('gathers reference values and every record string leaf, dropping short and unresolved ones', async () => {
    const records = new Map<string, unknown>([
      ['llm/a', { kind: 'api-key', key: 'record-key-value-1', env: { AWS_PROFILE: 'p', AWS_SECRET: 'record-env-value-2' } }],
      ['llm/b', { kind: 'grant', payload: { tokens: ['grant-token-value-3', 7, null], nested: { s: 'grant-nested-4' } } }],
    ])
    const source: SecretSource = {
      listRefs: async () => [ref('SET_REF'), ref('GONE_REF')],
      resolve: async name => (name === 'SET_REF' ? { value: 'ref-value-12345', source: 'file' } : undefined),
      listRecords: async () => [...records.keys()].map(k => ({ key: key(k), kind: 'api-key' as const })),
      readRecord: async k => records.get(k) as never,
    }
    expect([...await collectSecretValues(source)].sort()).toEqual([
      'grant-nested-4', 'grant-token-value-3', 'record-env-value-2', 'record-key-value-1', 'ref-value-12345',
    ])
  })

  it('collects string leaves of arrays and ignores non-string scalars', () => {
    const into = new Set<string>()
    collectStringLeaves(['x', 1, true, undefined, { y: 'z' }], into)
    expect([...into]).toEqual(['x', 'z'])
  })
})
