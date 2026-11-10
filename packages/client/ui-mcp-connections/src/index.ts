/**
 * User-managed MCP server connections, Host half. The live `servers` list in this
 * entry's configuration is reconciled into one `@deepseek-ai/dsh-mcp-client`
 * child plugin per usable enabled server. The browser half edits that list
 * through Settings.
 *
 * @module @deepseek-ai/dsh-client-ui-mcp-connections
 */

import type { Context, Fiber, Volatile, VolatileSnapshot } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import {
  apply as applyMcpClient, Config as McpClientConfig, inject as mcpClientInject, name as mcpClientName,
} from '@deepseek-ai/dsh-mcp-client'
// Type-only: the Loader's `loader/volatile-update` event.
import type {} from '@deepseek-ai/cordis-plugin-loader'
// Type-only: the `tools` service named by `inject`.
import type {} from '@deepseek-ai/dsh-tools'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'ui-mcp-connections'

/** Services required by the mcp-client children this plugin loads. */
export const inject = ['tools']

/** The mcp-client plugin, assembled from its runtime exports. */
const mcpClient = { name: mcpClientName, inject: mcpClientInject, Config: McpClientConfig, apply: applyMcpClient }

/** Valid server name; it becomes the mcp-client `serverName` and the `mcp__<name>__` tool prefix. */
export const SERVER_NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/

/** One user-managed MCP server. */
export interface Server {
  /** Tool namespace: tools appear as `mcp__<name>__<tool>`. */
  name: string
  /** Disabled servers stay in the list but are not connected. */
  enabled: boolean
  /** `stdio` runs `command` on this computer; `streamable-http` connects to `url`. */
  transport: 'stdio' | 'streamable-http'
  /** Executable for `stdio`. */
  command: string
  /** Arguments for `stdio`, passed without shell interpolation. */
  args: string[]
  /** Working directory for `stdio`; empty inherits the Host's. */
  cwd: string
  /** Extra environment variables for `stdio`; values are secrets. */
  env: Record<string, string>
  /** Endpoint for `streamable-http`. */
  url: string
  /** Extra request headers for `streamable-http`; values are secrets. */
  headers: Record<string, string>
}

/** Live server list. */
export interface Config {
  /** Servers in display order; Settings writes this field without remounting the plugin. */
  servers: Volatile<Server[]>
}

const ServerSchema = z.object({
  name: z.string().required().pattern(SERVER_NAME_PATTERN),
  enabled: z.boolean().default(true),
  transport: z.union([z.const('stdio'), z.const('streamable-http')]).default('stdio'),
  command: z.string().default(''),
  args: z.array(String).default([]),
  cwd: z.string().default(''),
  env: z.dict(z.string().role('secret')).default({}),
  url: z.string().default(''),
  headers: z.dict(z.string().role('secret')).default({}),
})

/** Config schema: the volatile `servers` list. */
export const Config = z.object({
  servers: z.array(ServerSchema).default([]).volatile(),
})

/** The mcp-client child configuration of one server; mcp-client defaults supply every other field. */
export type ChildConfig =
  | { serverName: string; transport: 'stdio'; command: string; args: string[]; env: Record<string, string>; cwd: string }
  | { serverName: string; transport: 'streamable-http'; url: string; headers: Record<string, string> }

/**
 * The mcp-client child configuration of a server, or undefined when the server is disabled or lacks the
 * field its transport needs.
 * @param server - one configured server.
 * @returns the child config.
 */
export function childConfigOf(server: VolatileSnapshot<Server>): ChildConfig | undefined {
  if (!server.enabled) return undefined
  if (server.transport === 'streamable-http') {
    if (server.url.trim() === '') return undefined
    return { serverName: server.name, transport: 'streamable-http', url: server.url, headers: { ...server.headers } }
  }
  if (server.command.trim() === '') return undefined
  return {
    serverName: server.name,
    transport: 'stdio',
    command: server.command,
    args: [...server.args],
    env: { ...server.env },
    cwd: server.cwd,
  }
}

interface Running {
  readonly fork: Fiber
  /** Stable JSON of the child config; a change replaces the fork. */
  readonly key: string
}

/**
 * Mount the reconciler: apply the list now and again on every live configuration update.
 * Passes run one after another, so a replaced server releases its mcp-client `serverName`
 * reservation before its successor loads.
 * @param ctx - plugin context that owns the mcp-client children.
 * @param config - live server list.
 */
export function apply(ctx: Context, config: Config): void {
  const running = new Map<string, Running>()
  let queue: Promise<void> = Promise.resolve()
  let disposed = false
  const isDisposed = (): boolean => disposed

  const stop = async (serverName: string): Promise<void> => {
    const entry = running.get(serverName)
    running.delete(serverName)
    if (entry === undefined) return
    try {
      await entry.fork.dispose()
    } catch (error) {
      ctx.logger.warn(`ui-mcp-connections: stopping "${serverName}" failed: ${messageOf(error)}`)
    }
  }

  const pass = async (): Promise<void> => {
    if (isDisposed()) return
    const wanted = new Map<string, { child: ChildConfig; key: string }>()
    const seen = new Set<string>()
    for (const server of config.servers.get()) {
      if (seen.has(server.name)) {
        ctx.logger.warn(`ui-mcp-connections: duplicate server name "${server.name}" ignored; the first entry wins`)
        continue
      }
      seen.add(server.name)
      const child = childConfigOf(server)
      if (child !== undefined) wanted.set(server.name, { child, key: JSON.stringify(child) })
    }
    for (const [serverName, entry] of [...running]) {
      if (wanted.get(serverName)?.key !== entry.key) await stop(serverName)
    }
    if (isDisposed()) return
    for (const [serverName, { child, key }] of wanted) {
      if (running.has(serverName)) continue
      const fork = ctx.plugin(mcpClient, child)
      running.set(serverName, { fork, key })
      fork.await().catch((error: unknown) => {
        ctx.logger.warn(`ui-mcp-connections: server "${serverName}" failed to start: ${messageOf(error)}`)
      })
    }
  }

  const reconcile = (): void => {
    queue = queue.then(pass).catch((error: unknown) => {
      ctx.logger.warn(`ui-mcp-connections: reconcile failed: ${messageOf(error)}`)
    })
  }

  reconcile()
  ctx.on('loader/volatile-update', reconcile)
  ctx.effect(() => async () => {
    disposed = true
    await queue
    await Promise.all([...running.keys()].map(stop))
  }, 'ui-mcp-connections: connections')
}

/** Diagnostic text of a failure without any configuration value. */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
