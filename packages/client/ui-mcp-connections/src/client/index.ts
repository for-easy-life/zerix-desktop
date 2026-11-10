/**
 * MCP connections settings plugin, browser half. It registers the MCP Settings
 * section while the General developer-tools preference is on, and adds the
 * Indonesian dictionary of its copy. The server list itself lives in the
 * Host half's volatile configuration, edited through the shared settings mirror.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
// Type-only: pulls the shell's SlotMap merge (the 'settings.section' entry).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: pulls the ctx.remote merge (remote.settings).
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { McpConnectionsController } from './controller.ts'
import { indonesianMcp } from './locale-id.ts'
import { en, zh, type McpKey } from './locales.ts'
import { MCP_SETTINGS_NS } from './model.ts'
import { McpSection } from './McpSection.tsx'
import type { McpSectionInjected } from './McpSection.tsx'

export type { McpSectionInjected, McpSectionProps } from './McpSection.tsx'
export type { McpKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The MCP connections section copy. */
    'settings.mcp': McpKey
  }
}

/** Dictionary namespace owned by this plugin. */
const NS = 'settings.mcp'

/** Settings navigation position: after Models (10), before Built-in plugins (15). */
const SECTION_ORDER = 12

/**
 * Required services. The `settings.section` declaration comes from ui-settings,
 * whose activation order relative to this plugin is not constrained, so the
 * section registers through `slots.inject()`.
 */
export const inject = ['slots', 'locale', 'remote', 'remote.settings', 'configForms']

/**
 * Register the section while developer tools are on, and follow the preference.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-mcp-connections: copy dictionaries')
  // The id pack may be absent; the dictionary is inert unless the language is defined elsewhere.
  ctx.effect(() => ctx.locale.register(NS, 'id', indonesianMcp), 'ui-mcp-connections: Indonesian copy')

  const controller = new McpConnectionsController(
    ctx.configForms.describe(),
    (ops, revision) => ctx.remote.settings.mutate(MCP_SETTINGS_NS, ops, revision),
  )
  ctx.effect(() => () => { controller.dispose() }, 'ui-mcp-connections: controller')

  const t = ctx.locale.bind(NS) as McpSectionInjected['t']
  const injected = (): McpSectionInjected => ({ controller, hooks: { snapshot: controller.store }, t })
  const developerTools = ctx.configForms.developerTools.enabled

  ctx.effect(() => {
    let withdraw: (() => void) | undefined
    const sync = (): void => {
      if (developerTools.getSnapshot()) {
        withdraw ??= ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'mcp',
          order: SECTION_ORDER,
          label: () => t('nav'),
          inject: injected,
        }, McpSection))
      } else {
        withdraw?.()
        withdraw = undefined
      }
    }
    sync()
    const unsubscribe = developerTools.subscribe(sync)
    return () => {
      unsubscribe()
      withdraw?.()
    }
  }, 'ui-mcp-connections: section')
}
