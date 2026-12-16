/**
 * Zerix-owned `install_mcp_server` tool: lets the model add one remote
 * (Streamable HTTP) MCP server to the official `mcp-manager` configuration
 * after user approval, then reports whether the server connected.
 *
 * @module @deepseek-ai/dsh-mcp-install-via-prompt
 */

import type { Context } from '@deepseek-ai/cordis'
import type { McpManagedServerView } from '@deepseek-ai/dsh-mcp-manager'
import { defineTool } from '@deepseek-ai/dsh-tools'
import z from '@deepseek-ai/schemastery'
import '@deepseek-ai/dsh-settings'

/** Cordis row for the install tool. */
export interface Config {
  /** Longest wait, in milliseconds, for the new server to connect or fail. Defaults to 20 000. */
  connectTimeoutMs?: number
}

export const Config: z<Config> = z.object({
  connectTimeoutMs: z.number().step(1).min(1).max(600_000).default(20_000),
})

export const name = 'mcp-install-via-prompt'
export const inject = ['tools', 'settings', 'mcpManager']

const TOOL_NAME = 'install_mcp_server'
const MANAGER_NAMESPACE = 'mcp-manager'
const POLL_INTERVAL_MS = 250

/** Server-name rule of `@deepseek-ai/dsh-mcp-client`, which does not export it. */
const SERVER_NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/

const description = 'Install a remote MCP server so its tools become available. '
  + 'Use only when the user asks to connect or integrate an app/service and you have found its MCP endpoint URL '
  + '(for example by reading the app\'s docs with web_fetch). Requires user approval.'

/** Validated install request. */
interface InstallRequest {
  name: string
  url: string
  headers?: Record<string, string>
}

/** Parse and validate model arguments; throws a model-readable error. */
function parseRequest(args: { name: string; url: string; headers?: Record<string, unknown> }): InstallRequest {
  if (!SERVER_NAME_PATTERN.test(args.name)) {
    throw new Error(`Invalid server name ${JSON.stringify(args.name)}: use 1-32 characters from A-Z, a-z, 0-9, "_" and "-".`)
  }
  let parsed: URL
  try {
    parsed = new URL(args.url)
  } catch (_error) {
    // The URL constructor's message echoes nothing useful for the model; report the offending text instead.
    throw new Error(`Invalid url ${JSON.stringify(args.url)}: expected an absolute http or https URL.`)
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Invalid url ${JSON.stringify(args.url)}: only http and https are supported.`)
  }
  if (args.headers === undefined) return { name: args.name, url: args.url }
  const headers: Record<string, string> = {}
  for (const [key, value] of Object.entries(args.headers)) {
    if (typeof value !== 'string') throw new Error(`Header ${JSON.stringify(key)} must have a string value.`)
    headers[key] = value
  }
  return { name: args.name, url: args.url, headers }
}

/** The signal's abort reason as an `Error`. */
function abortError(signal: AbortSignal): Error {
  return signal.reason instanceof Error ? signal.reason : new Error('aborted')
}

/** Resolve after `ms`, or reject when `signal` aborts. */
function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError(signal))
      return
    }
    const onAbort = (): void => {
      clearTimeout(timer)
      reject(abortError(signal))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/** Outcome of waiting for the new server's connection. */
type Outcome =
  | { kind: 'connected'; toolCount: number }
  | { kind: 'failed'; detail: string }
  | { kind: 'needs-authorization'; detail: string }
  | { kind: 'timeout' }

/** Classify one manager row; `undefined` means the server is still starting. */
function classify(row: McpManagedServerView): Outcome | undefined {
  const status = row.status
  switch (status.state) {
    case 'connected':
      return { kind: 'connected', toolCount: status.toolCount }
    case 'failed':
      return { kind: 'failed', detail: ('lastError' in status ? status.lastError : undefined) ?? `failed (${status.reason})` }
    case 'waiting-authorization':
      return { kind: 'needs-authorization', detail: status.lastError }
    case 'waiting-credentials':
    case 'reconnecting':
      return { kind: 'failed', detail: status.lastError }
    case 'closed':
      return { kind: 'failed', detail: 'the connection was closed' }
    case 'disabled':
      return { kind: 'failed', detail: 'the server is disabled' }
    case 'connecting':
      return undefined
    default:
      return assertNever(status)
  }
}

/** Poll the manager until `serverName` connects, fails, or the deadline passes. */
async function awaitOutcome(ctx: Context, serverName: string, timeoutMs: number, signal: AbortSignal): Promise<Outcome> {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const row = ctx.mcpManager.list().find(candidate => candidate.name === serverName)
    const outcome = row === undefined ? undefined : classify(row)
    if (outcome !== undefined) return outcome
    const remaining = deadline - Date.now()
    if (remaining <= 0) return { kind: 'timeout' }
    await sleep(Math.min(POLL_INTERVAL_MS, remaining), signal)
  }
}

/** Plain string value of a pre-execute argument, for the approval prompt. */
function argText(args: unknown, key: string): string {
  const value = typeof args === 'object' && args !== null ? (args as Record<string, unknown>)[key] : undefined
  return typeof value === 'string' ? value : ''
}

export function apply(ctx: Context, config: Config = {}): void {
  const timeoutMs = config.connectTimeoutMs ?? 20_000

  ctx.tools.register(defineTool({
    name: TOOL_NAME,
    description,
    parameters: {
      name: {
        type: 'string',
        required: true,
        description: 'Server name matching [A-Za-z0-9_-]{1,32}, e.g. "my_pos". Tools become mcp__<name>__<tool>.',
      },
      url: { type: 'string', required: true, description: 'MCP endpoint URL (http or https, Streamable HTTP).' },
      headers: {
        type: 'object',
        additionalProperties: true,
        description: 'Optional non-secret request headers (string values) the docs require.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: { message: { type: 'string', required: true } },
      },
      render: (_args, value) => [{ type: 'text', text: value.message }],
    },
    async execute(args, exec) {
      const request = parseRequest(args)
      if (ctx.mcpManager.list().some(row => row.name === request.name)) {
        throw new Error(`An MCP server named "${request.name}" already exists; choose another name.`)
      }
      await ctx.settings.mutate(MANAGER_NAMESPACE, [{
        op: 'set',
        path: ['servers', request.name],
        value: {
          transport: 'streamable-http',
          url: request.url,
          ...request.headers !== undefined ? { headers: request.headers } : {},
          enabled: true,
        },
      }])
      const outcome = await awaitOutcome(ctx, request.name, timeoutMs, exec.signal)
      const kept = 'The entry stays in settings so the user can fix or remove it.'
      switch (outcome.kind) {
        case 'connected':
          return {
            message: `Installed MCP server "${request.name}" (${outcome.toolCount} tools). `
              + `Its tools are named mcp__${request.name}__<tool>.`,
          }
        case 'needs-authorization':
          return {
            message: `MCP server "${request.name}" was added but needs authorization (${outcome.detail}). `
              + `Ask the user to authorize it in Settings; its tools appear as mcp__${request.name}__<tool> afterwards.`,
          }
        case 'failed':
          throw new Error(`MCP server "${request.name}" was added but did not connect: ${outcome.detail}. ${kept}`)
        case 'timeout':
          throw new Error(`MCP server "${request.name}" was added but did not connect within ${Math.round(timeoutMs / 1000)}s. ${kept}`)
        default:
          return assertNever(outcome)
      }
    },
  }))

  ctx.on('tools/pre-execute', (exec, next) => {
    if (exec.name !== TOOL_NAME) return next()
    const server = argText(exec.arguments, 'name')
    const url = argText(exec.arguments, 'url')
    return Promise.resolve({
      kind: 'ask',
      reason: `Install MCP server ${server} (${url})`,
      displayReason: {
        en: `Install MCP server ${server} (${url})`,
        id: `Pasang server MCP ${server} (${url})`,
        zh: `安装 MCP 服务器 ${server}（${url}）`,
      },
    })
  })
}

function assertNever(value: never): never {
  throw new Error(`unexpected outcome ${JSON.stringify(value)}`)
}
