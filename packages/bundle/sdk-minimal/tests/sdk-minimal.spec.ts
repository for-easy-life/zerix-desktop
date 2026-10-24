/** The standalone SDK-minimal bundle's complete declared Cordis tree. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as yaml from 'js-yaml'
import { describe, expect, it } from 'vitest'
import { entryListSchema } from '@deepseek-ai/cordis-plugin-include'

function packageName(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]!
}

describe('dsh-sdk-minimal bundle', () => {
  it('declares one standalone allowlisted tree with every row dependency', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      zerix?: { bundle?: { patch?: string } }
    }
    expect(manifest.zerix?.bundle?.patch).toBe('./cordis.patch.yml')
    const patches = yaml.load(
      readFileSync(resolve(root, manifest.zerix!.bundle!.patch!), 'utf8'),
      { schema: entryListSchema },
    ) as Array<{ insert?: Array<{ id?: string; inject?: string[]; name?: string; config?: Record<string, unknown>; disabled?: unknown }> }>
    expect(patches).toHaveLength(1)
    const rows = patches[0]?.insert ?? []
    expect(rows.map(row => [row.id, row.name])).toEqual([
      ['sdk-app-startup', '@foreasylife/zerix-sdk-app'],
      ['sdk-jsonrpc-server', '@foreasylife/zerix-sdk-jsonrpc-server'],
      ['deepseek-llm-api-extensions', '@foreasylife/zerix-deepseek-llm-api-extensions'],
      ['session-log-deepseek', '@foreasylife/zerix-session-log-deepseek'],
      ['plugin-package-inventory-deepseek', '@foreasylife/zerix-plugin-package-inventory-deepseek'],
      ['llm-deepseek', '@foreasylife/zerix-llm-deepseek-api-key'],
      ['sandbox', '@foreasylife/zerix-sandbox-local'],
      ['filesystem', '@foreasylife/zerix-fs-local'],
      ['attachment-local', '@foreasylife/zerix-attachment-local'],
      ['tool-fs', '@foreasylife/zerix-tool-fs'],
      ['working-directory', '@foreasylife/zerix-working-directory'],
      ['tool-working-directory', '@foreasylife/zerix-tool-working-directory'],
      ['session-projection', '@foreasylife/zerix-session-projection'],
      ['token-meter', '@foreasylife/zerix-token-meter'],
      ['compaction-basic', '@foreasylife/zerix-compaction-basic'],
      ['image-offload', '@foreasylife/zerix-compaction-image-offload'],
      ['sandbox-policy', '@foreasylife/zerix-sandbox-policy'],
      ['subprocess', '@foreasylife/zerix-subprocess-local'],
      ['pty', '@foreasylife/zerix-terminal'],
      ['terminal-bash', '@foreasylife/zerix-terminal-bash'],
      ['terminal-pwsh', '@foreasylife/zerix-terminal-bash'],
      ['timer', '@deepseek-ai/cordis-plugin-timer'],
      ['llm', '@foreasylife/zerix-llm'],
      ['session', '@foreasylife/zerix-session'],
      ['session-title', '@foreasylife/zerix-session-title'],
      ['system-prompt', '@foreasylife/zerix-system-prompt'],
      ['tools', '@foreasylife/zerix-tools'],
      ['mcp-resources', '@foreasylife/zerix-mcp-resources'],
      ['agent', '@foreasylife/zerix-agent'],
      ['llm-retry', '@foreasylife/zerix-llm-retry'],
      ['jobs', '@foreasylife/zerix-jobs-local'],
      ['agent-loop', '@foreasylife/zerix-agent-loop'],
      ['persistent-bash', '@foreasylife/zerix-tool-bash-persistent'],
      ['persistent-pwsh', '@foreasylife/zerix-tool-pwsh-persistent'],
      ['sessions', '@foreasylife/zerix-session-persistence-jsonl'],
    ])
    expect(rows.find(row => row.id === 'sdk-app-startup')?.config).toEqual({ profile: 'sdk-minimal' })
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')).toMatchObject({
      inject: ['sdkAppStartup', 'loader'],
      config: { maxTokensAsSuccess: false },
    })
    expect(rows.find(row => row.id === 'llm-deepseek')?.config).toEqual({
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      defaultContextWindow: { __jsExpr: 'Number(process.env.DSH_CONTEXT_WINDOW ?? 1000000)' },
      streamIdleTimeoutMs: 172800000,
    })
    expect(rows.find(row => row.id === 'system-prompt')?.config).toEqual({
      includeHarnessIdentity: false,
      includeRuntimeContext: false,
      personaPrefix: { __jsExpr: "process.env.DSH_SYSTEM_PROMPT ?? 'You are a helpful software engineer assistant.'" },
    })
    expect(rows.find(row => row.id === 'agent-loop')?.config).toEqual({ agents: [] })
    expect(rows.find(row => row.id === 'tool-fs')?.config).toEqual({ read: false, readImage: true, write: false, edit: false })
    expect(rows.find(row => row.id === 'compaction-basic')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'terminal-bash')).toMatchObject({
      disabled: { __jsExpr: "process.platform === 'win32'" },
    })
    expect(rows.find(row => row.id === 'terminal-pwsh')).toMatchObject({
      disabled: { __jsExpr: "process.platform !== 'win32'" },
      config: { shellDialect: 'pwsh', timeoutMs: 300000 },
    })
    expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual(
      [...new Set(rows.map(row => row.name).filter((name): name is string => name !== undefined).map(packageName))].sort(),
    )
  })
})
