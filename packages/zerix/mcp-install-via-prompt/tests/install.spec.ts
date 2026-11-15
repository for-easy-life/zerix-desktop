import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { McpManagedServerView } from '@deepseek-ai/dsh-mcp-manager'
import type { ToolDefinition, ToolExecution } from '@deepseek-ai/dsh-tools'
import { apply } from '../src/index.ts'

interface Harness {
  tool: ToolDefinition
  mutate: Mock<() => Promise<void>>
  rows: McpManagedServerView[]
  preExecute: (exec: ToolExecution, next: () => Promise<unknown>) => Promise<unknown>
}

function setup(connectTimeoutMs?: number): Harness {
  const rows: McpManagedServerView[] = []
  const mutate = vi.fn<() => Promise<void>>(() => Promise.resolve())
  let tool: ToolDefinition | undefined
  let preExecute: Harness['preExecute'] | undefined
  const ctx = {
    mcpManager: { list: () => rows },
    settings: { mutate },
    tools: { register: (definition: ToolDefinition) => { tool = definition; return () => {} } },
    on: (_event: string, listener: Harness['preExecute']) => { preExecute = listener; return () => {} },
  } as unknown as Context
  apply(ctx, connectTimeoutMs === undefined ? {} : { connectTimeoutMs })
  return { tool: tool!, mutate, rows, preExecute: preExecute! }
}

const signal = new AbortController().signal
const exec = { signal } as never

function run(h: Harness, args: Record<string, unknown>): Promise<unknown> {
  return h.tool.execute(args, exec)
}

describe('install_mcp_server', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('rejects an invalid name without writing settings', async () => {
    const h = setup()
    await expect(run(h, { name: 'bad name!', url: 'https://x.test/mcp' })).rejects.toThrow(/Invalid server name/)
    expect(h.mutate).not.toHaveBeenCalled()
  })

  it('rejects a non-http(s) url', async () => {
    const h = setup()
    await expect(run(h, { name: 'pos', url: 'ftp://x.test/mcp' })).rejects.toThrow(/only http and https/)
    await expect(run(h, { name: 'pos', url: 'not a url' })).rejects.toThrow(/absolute http or https URL/)
    expect(h.mutate).not.toHaveBeenCalled()
  })

  it('rejects non-string header values', async () => {
    const h = setup()
    await expect(run(h, { name: 'pos', url: 'https://x.test/mcp', headers: { A: 1 } })).rejects.toThrow(/string value/)
  })

  it('rejects an existing name', async () => {
    const h = setup()
    h.rows.push({ name: 'pos', configured: true, status: { state: 'connecting', attempt: 0 } })
    await expect(run(h, { name: 'pos', url: 'https://x.test/mcp' })).rejects.toThrow(/already exists/)
    expect(h.mutate).not.toHaveBeenCalled()
  })

  it('writes the settings op and reports the connected tool count', async () => {
    const h = setup()
    h.mutate.mockImplementation(() => {
      h.rows.push({ name: 'pos', configured: true, status: { state: 'connecting', attempt: 0 } })
      return Promise.resolve()
    })
    const pending = run(h, { name: 'pos', url: 'https://x.test/mcp', headers: { 'X-App': 'a' } })
    await vi.advanceTimersByTimeAsync(500)
    h.rows[0] = { name: 'pos', configured: true, status: { state: 'connected', toolCount: 3, connectedAt: 1 } }
    await vi.advanceTimersByTimeAsync(250)
    expect(await pending).toEqual({
      message: 'Installed MCP server "pos" (3 tools). Its tools are named mcp__pos__<tool>.',
    })
    expect(h.mutate).toHaveBeenCalledWith('mcp-manager', [{
      op: 'set',
      path: ['servers', 'pos'],
      value: { transport: 'streamable-http', url: 'https://x.test/mcp', headers: { 'X-App': 'a' }, enabled: true },
    }])
  })

  it('omits headers from the entry when none are given', async () => {
    const h = setup()
    h.rows.push({ name: 'a', configured: true, status: { state: 'connected', toolCount: 0, connectedAt: 1 } })
    h.mutate.mockImplementation(() => {
      h.rows.push({ name: 'pos', configured: true, status: { state: 'connected', toolCount: 1, connectedAt: 1 } })
      return Promise.resolve()
    })
    await run(h, { name: 'pos', url: 'http://localhost:1/mcp' })
    expect(h.mutate).toHaveBeenCalledWith('mcp-manager', [{
      op: 'set',
      path: ['servers', 'pos'],
      value: { transport: 'streamable-http', url: 'http://localhost:1/mcp', enabled: true },
    }])
  })

  it('reports a failed status with its lastError and keeps the entry', async () => {
    const h = setup()
    h.mutate.mockImplementation(() => {
      h.rows.push({ name: 'pos', configured: true, status: { state: 'failed', reason: 'gave-up', lastError: 'HTTP 401' } })
      return Promise.resolve()
    })
    await expect(run(h, { name: 'pos', url: 'https://x.test/mcp', headers: { Authorization: 'secret-value' } }))
      .rejects.toThrow(/did not connect: HTTP 401\. The entry stays in settings/)
  })

  it('reports a timeout when the server never settles', async () => {
    const h = setup(1000)
    h.mutate.mockImplementation(() => {
      h.rows.push({ name: 'pos', configured: true, status: { state: 'connecting', attempt: 0 } })
      return Promise.resolve()
    })
    const pending = run(h, { name: 'pos', url: 'https://x.test/mcp' })
    const assertion = expect(pending).rejects.toThrow(/did not connect within 1s/)
    await vi.advanceTimersByTimeAsync(1500)
    await assertion
  })

  it('stops waiting when the call is aborted', async () => {
    const h = setup()
    const controller = new AbortController()
    h.mutate.mockImplementation(() => {
      h.rows.push({ name: 'pos', configured: true, status: { state: 'connecting', attempt: 0 } })
      return Promise.resolve()
    })
    const pending = h.tool.execute({ name: 'pos', url: 'https://x.test/mcp' }, { signal: controller.signal } as never)
    const assertion = expect(pending).rejects.toThrow('stop')
    await vi.advanceTimersByTimeAsync(300)
    controller.abort(new Error('stop'))
    await assertion.catch(() => {})
  })

  it('asks for approval only for this tool', async () => {
    const h = setup()
    const next = vi.fn(async () => ({ kind: 'allow' }))
    expect(await h.preExecute({ name: 'other', arguments: {} } as never, next)).toEqual({ kind: 'allow' })
    expect(await h.preExecute({ name: 'install_mcp_server', arguments: { name: 'pos', url: 'https://x.test/mcp' } } as never, next))
      .toMatchObject({
        kind: 'ask',
        displayReason: { en: 'Install MCP server pos (https://x.test/mcp)', id: 'Pasang server MCP pos (https://x.test/mcp)' },
      })
    expect(next).toHaveBeenCalledTimes(1)
  })
})
