/**
 * Pure model of the MCP Servers page: joins the manager's live server views
 * with the redacted `mcp-manager` settings value into display rows, and builds
 * the `enabled` write. Header and environment values are never read into rows;
 * only the edit form reads one remote entry's headers on demand.
 */

import type { McpManagedServerView, SettingsPathOpView } from '@deepseek-ai/dsh-api-remotes/client'

/** Settings namespace of the manager plugin: its profile entry id. */
export const MANAGER_SETTINGS_NS = 'mcp-manager'

/** Display state of one server, mapped from the manager's status union. */
export type StatusKind =
  | 'connected' | 'connecting' | 'reconnecting' | 'waiting-credentials' | 'waiting-authorization' | 'failed' | 'disabled' | 'closed'

/** Status badge of a row. */
export interface RowStatus {
  kind: StatusKind
  /** Registered tools; present only while connected. */
  toolCount?: number
  /** Diagnostic text of the latest failure, when the status carries one. */
  lastError?: string
}

/** One server as the page renders it. */
export interface ServerRow {
  name: string
  /** Where the entry comes from: the user's settings, or a plugin registration (read-only). */
  owner: 'settings' | 'plugin'
  /** Unknown for plugin-registered entries, whose configuration the settings value does not hold. */
  transport: 'stdio' | 'streamable-http' | undefined
  /** Endpoint URL, or the command alone (arguments may embed tokens); empty when unknown. */
  target: string
  enabled: boolean
  status: RowStatus
  /** The switch may write `enabled`. */
  canToggle: boolean
  /** Reconnect applies: the entry is configured and enabled. */
  canRestart: boolean
  /** Edit and delete apply: a settings-owned `streamable-http` entry in a writable profile. */
  canEdit: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Map the manager's status to a display status.
 * @param status - the status of one server view.
 * @returns the badge kind plus the tool count or last error the state carries.
 */
export function statusOf(status: McpManagedServerView['status']): RowStatus {
  switch (status.state) {
    case 'connected': return { kind: 'connected', toolCount: status.toolCount }
    case 'connecting': return { kind: 'connecting' }
    case 'disabled': return { kind: 'disabled' }
    case 'closed': return { kind: 'closed' }
    case 'waiting-credentials': return { kind: 'waiting-credentials', lastError: status.lastError }
    case 'waiting-authorization': return { kind: 'waiting-authorization', lastError: status.lastError }
    case 'reconnecting': return { kind: 'reconnecting', lastError: status.lastError }
    case 'failed':
      if (status.reason === 'load') return { kind: 'failed', lastError: status.lastError }
      if (status.reason === 'cleanup') {
        return status.result.cleanupError === undefined
          ? { kind: 'failed' }
          : { kind: 'failed', lastError: status.result.cleanupError }
      }
      return status.lastError === undefined ? { kind: 'failed' } : { kind: 'failed', lastError: status.lastError }
    default: return status satisfies never
  }
}

/**
 * Join live views with the settings value into rows.
 * @param views - the manager's complete server list.
 * @param settingsValue - the redacted `mcp-manager` namespace value (`{ servers: { <name>: entry } }`).
 * @param writable - whether the profile accepts settings writes.
 * @returns rows in manager order; entries removed from configuration but retained for cleanup are omitted.
 */
export function rowsOf(views: readonly McpManagedServerView[], settingsValue: unknown, writable: boolean): ServerRow[] {
  const servers = isRecord(settingsValue) && isRecord(settingsValue['servers']) ? settingsValue['servers'] : {}
  return views.filter(view => view.configured).map((view) => {
    const entry = servers[view.name]
    const status = statusOf(view.status)
    if (!isRecord(entry)) {
      return {
        name: view.name, owner: 'plugin', transport: undefined, target: '', enabled: status.kind !== 'disabled',
        status, canToggle: false, canRestart: false, canEdit: false,
      } satisfies ServerRow
    }
    const transport = entry['transport'] === 'streamable-http' ? 'streamable-http' : 'stdio'
    const enabled = entry['enabled'] !== false
    const command = typeof entry['command'] === 'string' ? entry['command'] : ''
    const url = typeof entry['url'] === 'string' ? entry['url'] : ''
    return {
      name: view.name,
      owner: 'settings',
      transport,
      target: transport === 'streamable-http' ? url : command,
      enabled,
      status,
      canToggle: writable,
      canRestart: enabled,
      canEdit: writable && transport === 'streamable-http',
    } satisfies ServerRow
  })
}

/**
 * Read one settings-owned `streamable-http` entry for the edit form.
 * @param settingsValue - the `mcp-manager` namespace value.
 * @param name - the `servers` key.
 * @returns the URL and headers, or undefined for a missing or non-remote entry.
 */
export function remoteEntryOf(
  settingsValue: unknown, name: string,
): { name: string; url: string; headers: Record<string, string> } | undefined {
  const servers = isRecord(settingsValue) && isRecord(settingsValue['servers']) ? settingsValue['servers'] : {}
  const entry = servers[name]
  if (!isRecord(entry) || entry['transport'] !== 'streamable-http') return undefined
  const rawHeaders = isRecord(entry['headers']) ? entry['headers'] : {}
  const headers: Record<string, string> = {}
  for (const [key, value] of Object.entries(rawHeaders)) if (typeof value === 'string') headers[key] = value
  return { name, url: typeof entry['url'] === 'string' ? entry['url'] : '', headers }
}

/**
 * Build the settings write that connects or disconnects one configured server.
 * @param name - the `servers` key.
 * @param enabled - the requested `enabled` value.
 * @returns one `set` op on `servers.<name>.enabled`.
 */
export function enabledOps(name: string, enabled: boolean): SettingsPathOpView[] {
  return [{ op: 'set', path: ['servers', name, 'enabled'], value: enabled }]
}
