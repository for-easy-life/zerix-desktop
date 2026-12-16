/** Zerix: approval for MCP tools whose server sets `annotations.destructiveHint === true`. */

import { z } from 'zod'
import { expect, it, onTestFinished } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { Client, InMemoryTransport } from '@modelcontextprotocol/client'
import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import type { PreToolDecision, ToolExecution } from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import { McpStatusCell } from '../src/status.ts'
import { syncTools, type ToolBridgeOptions } from '../src/tools.ts'

async function setup() {
  const ctx = new Context()
  onTestFinished(() => ctx.fiber.dispose())
  // ToolRuntime starts only once the session data and projection services exist.
  await ctx.plugin(PersistedSessionDataService)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  // The status cell registers each tool through ctx.tools, which needs the native registry mounted.
  await ctx.plugin(NativeToolRegistry)
  const server = new McpServer({ name: 'fixture', version: '1' })
  const input = { inputSchema: z.object({}) }
  const result = async () => ({ content: [] })
  server.registerTool('wipe', { ...input, annotations: { destructiveHint: true } }, result)
  server.registerTool('read', { ...input, annotations: { destructiveHint: false } }, result)
  server.registerTool('plain', input, result)
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  const serving = serveStdio(() => server, { transport: serverTransport })
  const client = new Client({ name: 'c', version: '1' })
  await client.connect(clientTransport)
  onTestFinished(async () => { await client.close(); await serving.close() })
  const opts: ToolBridgeOptions = {
    serverName: 'fixture', toolCallTimeoutMs: 1_000, signal: new AbortController().signal, registrar: new McpStatusCell(() => {}),
  }
  const gate = (name: string) => ctx.waterfall(
    'tools/pre-execute', { name } as ToolExecution, () => Promise.resolve<PreToolDecision>({ kind: 'allow' }),
  )
  return { ctx, client, opts, gate }
}

it('asks for a destructive tool only, with localized text', async () => {
  const { ctx, client, opts, gate } = await setup()
  await syncTools(client, ctx, opts, new Map())
  expect(await gate('mcp__fixture__wipe')).toEqual({
    kind: 'ask',
    reason: 'MCP tool fixture/wipe is marked destructive by its server',
    displayReason: {
      en: 'MCP tool fixture/wipe is marked destructive by its server',
      id: 'Tool MCP fixture/wipe ditandai berbahaya oleh servernya',
      zh: 'MCP 工具 fixture/wipe 被其服务器标记为破坏性操作',
    },
  })
  expect(await gate('mcp__fixture__read')).toEqual({ kind: 'allow' })
  expect(await gate('mcp__fixture__plain')).toEqual({ kind: 'allow' })
})

it('removes the listener when the tool generation is replaced or disposed', async () => {
  const { ctx, client, opts, gate } = await setup()
  const first = await syncTools(client, ctx, opts, new Map())
  expect((await gate('mcp__fixture__wipe')).kind).toBe('ask')
  const second = await syncTools(client, ctx, opts, first)
  expect((await gate('mcp__fixture__wipe')).kind).toBe('ask')
  for (const dispose of second.values()) dispose()
  expect(await gate('mcp__fixture__wipe')).toEqual({ kind: 'allow' })
})
