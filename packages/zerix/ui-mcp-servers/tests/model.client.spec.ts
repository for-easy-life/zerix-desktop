/** Status mapping, row joining, and the enabled write of the MCP Servers page model. */

import { describe, expect, it } from 'vitest'
import type { McpManagedServerView } from '@deepseek-ai/dsh-api-remotes/client'
import { enabledOps, rowsOf, statusOf } from '../src/client/model.ts'

const connected = { state: 'connected', toolCount: 3, connectedAt: 1 } as const

describe('statusOf', () => {
  it.each([
    [connected, { kind: 'connected', toolCount: 3 }],
    [{ state: 'connecting', attempt: 0 }, { kind: 'connecting' }],
    [{ state: 'disabled' }, { kind: 'disabled' }],
    [{ state: 'closed', result: { closeConfirmed: true } }, { kind: 'closed' }],
    [{ state: 'waiting-credentials', lastError: 'no token' }, { kind: 'waiting-credentials', lastError: 'no token' }],
    [
      { state: 'reconnecting', attempt: 1, maxAttempts: 5, nextRetryAtMs: 2, lastError: 'refused' },
      { kind: 'reconnecting', lastError: 'refused' },
    ],
    [{ state: 'failed', reason: 'gave-up', lastError: 'boom' }, { kind: 'failed', lastError: 'boom' }],
    [{ state: 'failed', reason: 'reconnect-disabled' }, { kind: 'failed' }],
    [{ state: 'failed', reason: 'load', lastError: 'bad plugin' }, { kind: 'failed', lastError: 'bad plugin' }],
    [{ state: 'failed', reason: 'cleanup', result: { closeConfirmed: false, cleanupError: 'stuck' } }, { kind: 'failed', lastError: 'stuck' }],
  ] satisfies [McpManagedServerView['status'], unknown][])('maps %j', (status, expected) => {
    expect(statusOf(status)).toEqual(expected)
  })
})

describe('rowsOf', () => {
  const views: McpManagedServerView[] = [
    { name: 'notion', configured: true, status: connected },
    { name: 'local', configured: true, status: { state: 'disabled' } },
    { name: 'from-plugin', configured: true, status: connected },
    { name: 'gone', configured: false, status: { state: 'closed', result: { closeConfirmed: true } } },
  ]
  const settings = {
    servers: {
      notion: { transport: 'streamable-http', url: 'https://mcp.example/notion', headers: { Authorization: 'Bearer SECRET-HEADER' }, enabled: true },
      local: { transport: 'stdio', command: 'npx', args: ['-y', 'tok-ARG'], env: { KEY: 'SECRET-ENV' }, enabled: false },
    },
  }

  it('joins live status with the entry fields and omits retained removed entries', () => {
    const rows = rowsOf(views, settings, true)
    expect(rows.map(row => row.name)).toEqual(['notion', 'local', 'from-plugin'])
    expect(rows[0]).toMatchObject({
      owner: 'settings', transport: 'streamable-http', target: 'https://mcp.example/notion', enabled: true,
      canToggle: true, canRestart: true, status: { kind: 'connected', toolCount: 3 },
    })
    expect(rows[1]).toMatchObject({ transport: 'stdio', target: 'npx', enabled: false, canToggle: true, canRestart: false })
  })

  it('shows plugin-registered entries read-only', () => {
    expect(rowsOf(views, settings, true)[2]).toMatchObject({
      owner: 'plugin', transport: undefined, target: '', canToggle: false, canRestart: false,
    })
  })

  it('locks the switch when the settings document is read-only', () => {
    expect(rowsOf(views, settings, false).map(row => row.canToggle)).toEqual([false, false, false])
  })

  it('never carries header, environment, or argument values', () => {
    const text = JSON.stringify(rowsOf(views, settings, true))
    for (const secret of ['SECRET-HEADER', 'SECRET-ENV', 'tok-ARG']) expect(text).not.toContain(secret)
  })
})

describe('enabledOps', () => {
  it('writes only servers.<name>.enabled', () => {
    expect(enabledOps('notion', false)).toEqual([{ op: 'set', path: ['servers', 'notion', 'enabled'], value: false }])
  })
})
