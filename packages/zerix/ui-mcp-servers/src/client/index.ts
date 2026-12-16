/**
 * MCP Servers settings plugin, browser half. Registers one Settings section
 * above Zerix's "Advanced" entry and the Indonesian dictionary of its copy.
 * Live status comes from `remote.mcpManager.watch`; settings writes are
 * `servers.<name>` through the Settings Remote; secret header values go to
 * the Credentials Remote.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
// Type-only: pulls the shell's SlotMap merge (the 'settings.section' entry).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: pulls the ctx.remote merge (remote.settings, remote.mcpManager).
import type { McpManagedServerView } from '@deepseek-ai/dsh-api-remotes/client'
import { McpServersController } from './controller.ts'
import { indonesianMcpServers } from './locale-id.ts'
import { en, zh, ja, es, fr, de, ru, pt, type McpServersKey } from './locales.ts'
import { MANAGER_SETTINGS_NS } from './model.ts'
import { McpServersSection } from './McpServersSection.tsx'
import type { McpServersSectionInjected } from './McpServersSection.tsx'

export type { McpServersSectionInjected, McpServersSectionProps } from './McpServersSection.tsx'
export type { McpServersKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** The MCP Servers section copy. */
    'settings.mcpServers': McpServersKey
  }
}

/** Dictionary namespace owned by this plugin. */
const NS = 'settings.mcpServers'

/** Settings navigation position: after the built-in sections, before Zerix's Advanced entry (1000). */
const SECTION_ORDER = 900

/** Required services; the section registers through `slots.inject()` because ui-settings activates independently. */
export const inject = ['slots', 'locale', 'remote', 'remote.settings', 'remote.mcpManager', 'remote.credentials', 'configForms']

/**
 * Register the section and follow the manager's server stream.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'ui-mcp-servers: copy dictionaries')
  // The id pack may be absent; the dictionary is inert unless the language is defined elsewhere.
  ctx.effect(() => ctx.locale.register(NS, 'id', indonesianMcpServers), 'ui-mcp-servers: Indonesian copy')

  const controller = new McpServersController(
    ctx.configForms.describe(),
    (ops, revision) => ctx.remote.settings.mutate(MANAGER_SETTINGS_NS, ops, revision),
    name => ctx.remote.mcpManager.restart(name),
    async (ref, value) => {
      const response = await ctx.remote.credentials.set(ref, value)
      return response.ok ? undefined : response.error.message
    },
  )
  ctx.effect(() => () => { controller.dispose() }, 'ui-mcp-servers: controller')

  const stream = ctx.remote.$stream<McpManagedServerView[]>({
    name: 'mcp-manager servers', open: signal => ctx.remote.mcpManager.watch(signal), ended: () => new Error('mcp-manager stream ended'),
  })
  let disposed = false
  ctx.effect(() => () => { disposed = true; return stream.dispose() }, 'ui-mcp-servers: server stream')
  void (async () => {
    for await (const frame of stream) {
      controller.accept(frame.value)
      frame.accept()
    }
  })().catch((error: unknown) => {
    if (!disposed) controller.streamFailed(error instanceof Error ? error.message : String(error))
  })

  const t = ctx.locale.bind(NS) as McpServersSectionInjected['t']
  ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'mcp-servers',
    order: SECTION_ORDER,
    label: () => t('nav'),
    inject: (): McpServersSectionInjected => ({ controller, hooks: { snapshot: controller.store }, t }),
  }, McpServersSection)), 'ui-mcp-servers: section')
}
