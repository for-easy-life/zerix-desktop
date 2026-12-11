import { Context } from '@deepseek-ai/cordis'
import { HostConnectionService } from '@deepseek-ai/dsh-client-connection'
import type { BrowserAuth } from '@deepseek-ai/dsh-client-connection/src/browser-auth.ts'
import type { CredentialRef } from '@deepseek-ai/dsh-credentials'
import { SESSION_FORMAT_VERSION } from '@deepseek-ai/dsh-session'
import type { SessionHeader, SessionId } from '@deepseek-ai/dsh-session'
import type { SessionHandle } from '@deepseek-ai/dsh-session-persistence'
import * as SessionLogExport from '@deepseek-ai/dsh-session-log-export'
import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import SessionLogRedact from '../src/index.ts'

const FAKE_API_KEY = 'fake-deepseek-key-0123456789'
const FAKE_GRANT_TOKEN = 'fake-grant-token-ABCDEFGH'

function sid(value: string): SessionId {
  return value as SessionId
}

function handleOf(id: string, output: string): SessionHandle {
  const header: SessionHeader = {
    version: SESSION_FORMAT_VERSION,
    id: sid(id),
    createdAt: 1,
    isSeeded: false,
    cwd: '/workspace',
    delegationDepth: 0,
  }
  return {
    id: header.id,
    header,
    access: 'read',
    read: async () => ({
      eventState: 'detached',
      events: [{ type: 'tool/result', seq: 1, time: 2, data: { output } }],
    }),
    close: async () => {},
  } as never
}

interface Mount {
  readonly fetch: (query: string) => Promise<Response>
  readonly dispose: () => Promise<void>
}

async function mount(options: { redact: 'real' | 'failing' | 'absent'; subagent?: boolean }): Promise<Mount> {
  const ctx = new Context()
  ctx.provide('commands', { register: () => () => {} } as never)
  const leak = (id: string): string => `$ grep KEY ~/.dsh/.credentials.yaml\nDEEPSEEK_API_KEY: ${FAKE_API_KEY}\ngrant ${FAKE_GRANT_TOKEN} ${id}`
  ctx.provide('sessionQuery', {
    traceSession: async () => ({
      descendants: options.subagent === true
        ? [{ session: { header: handleOf('child', '').header }, descendants: [] }]
        : [],
    }),
  } as never)
  ctx.provide('sessionPersistence', {
    stat: async (id: SessionId) => ({ header: handleOf(String(id), '').header }),
    open: async (id: SessionId) => handleOf(String(id), leak(String(id))),
  } as never)
  ctx.provide('attachments', { readImage: async () => { throw new Error('no media') } } as never)
  const connection = new HostConnectionService(ctx, [], {} as BrowserAuth)
  const fibers: Array<ReturnType<Context['plugin']>> = []
  if (options.redact === 'real') {
    ctx.provide('credentials', {
      listRefs: async () => ['DEEPSEEK_API_KEY' as CredentialRef],
      resolve: async () => ({ value: FAKE_API_KEY, source: 'file' }),
      listRecords: async () => [{ key: 'llm/grant', kind: 'grant' }],
      readRecord: async () => ({ kind: 'grant', payload: { accessToken: FAKE_GRANT_TOKEN } }),
    } as never)
    fibers.push(ctx.plugin(SessionLogRedact))
  } else if (options.redact === 'failing') {
    ctx.provide('sessionLogRedact', { prepare: async () => { throw new Error('/private/credentials.yaml unreadable') } } as never)
  }
  fibers.push(ctx.plugin(SessionLogExport))
  for (const fiber of fibers) await fiber.await()
  const handler = connection.createSharedFetchHandler('/api')
  return {
    fetch: query => handler.fetch(
      new Request(`http://host${SessionLogExport.SESSION_LOG_EXPORT_PATH}?${query}`),
      connection.browserPeer,
    ),
    dispose: async () => { for (const fiber of fibers) await fiber.dispose() },
  }
}

async function logsOf(response: Response): Promise<Record<string, string>> {
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
  return Object.fromEntries(Object.entries(files).map(([path, data]) => [path, strFromU8(data)]))
}

describe('session log export redaction', () => {
  it('exports root and descendant logs with credential-store values masked and lines still parseable', async () => {
    const { fetch, dispose } = await mount({ redact: 'real', subagent: true })
    const response = await fetch('sessionId=root&includeDescendants=true')
    expect(response.status).toBe(200)
    const logs = await logsOf(response)
    expect(Object.keys(logs)).toEqual([
      SessionLogExport.SESSION_LOG_FILENAME,
      `subagents/child/${SessionLogExport.SESSION_LOG_FILENAME}`,
    ])
    for (const text of Object.values(logs)) {
      expect(text).not.toContain(FAKE_API_KEY)
      expect(text).not.toContain(FAKE_GRANT_TOKEN)
      expect(text).toContain('[REDACTED]')
      for (const line of text.trimEnd().split('\n')) expect(() => { JSON.parse(line) }).not.toThrow()
    }
    await dispose()
  })

  it('fails the export instead of shipping unredacted logs when the redactor cannot be prepared', async () => {
    const { fetch, dispose } = await mount({ redact: 'failing' })
    const response = await fetch('sessionId=root')
    expect(response.status).toBe(500)
    expect(await response.text()).not.toContain('credentials.yaml')
    await dispose()
  })

  it('exports verbatim when no redaction service is mounted', async () => {
    const { fetch, dispose } = await mount({ redact: 'absent' })
    const logs = await logsOf(await fetch('sessionId=root'))
    expect(logs[SessionLogExport.SESSION_LOG_FILENAME]).toContain(FAKE_API_KEY)
    await dispose()
  })
})
