/** Controller derivation from the settings mirror and the watch stream, and its two writes. */

import { describe, expect, it, vi } from 'vitest'
import type { McpManagedServerView, SettingsNamespaceView } from '@deepseek-ai/dsh-api-remotes/client'
import type { SettingsDescribeFace, SettingsMirrorSnapshot } from '@deepseek-ai/dsh-client-ui-settings/client'
import { McpServersController } from '../src/client/controller.ts'
import { blankHeader, headerDraftOf, parseImport, type ServerDraft } from '../src/client/server-form.ts'

const views: McpManagedServerView[] = [
  { name: 'notion', configured: true, status: { state: 'connected', toolCount: 2, connectedAt: 1 } },
  { name: 'from-plugin', configured: true, status: { state: 'connecting', attempt: 0 } },
]

function namespaceView(enabled: boolean, revision: number): SettingsNamespaceView {
  return {
    ns: 'mcp-manager', autoGenerate: false, schema: {}, applies: 'live', secrets: [], revision,
    value: { servers: { notion: { transport: 'streamable-http', url: 'https://mcp.example/n', enabled } } },
  }
}

/** Minimal mirror face: `served` false drops the manager namespace from the view. */
function mirror(options: { served?: boolean; writable?: boolean; error?: string } = {}) {
  const { served = true, writable = true, error = null } = options
  let snapshot: SettingsMirrorSnapshot = {
    status: 'ready',
    view: error === null ? { writable, hasDocument: true, namespaces: served ? [namespaceView(true, 4)] : [] } : undefined,
    error,
  }
  const listeners = new Set<() => void>()
  const acceptView = vi.fn((view: SettingsNamespaceView): void => {
    snapshot = { status: 'ready', view: { writable, hasDocument: true, namespaces: [view] }, error: null }
    for (const listener of listeners) listener()
  })
  const face: SettingsDescribeFace = {
    getSnapshot: () => snapshot,
    subscribe: (listener) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    ensure: () => Promise.resolve(),
    acceptView,
  }
  return { face, acceptView }
}

async function ready(bench = mirror()) {
  const { face, acceptView } = bench
  const mutate = vi.fn((_ops: unknown, _revision: number) => Promise.resolve({ ok: true as const, value: namespaceView(false, 5) }))
  const restart = vi.fn((_name: string) => Promise.resolve({ ok: true as const }))
  const store = vi.fn((_ref: string, _value: string): Promise<string | undefined> => Promise.resolve(undefined))
  const controller = new McpServersController(face, mutate, restart, store)
  await controller.load()
  controller.accept(views)
  return { controller, mutate, restart, store, face, acceptView }
}

describe('McpServersController', () => {
  it('stays loading until both the mirror and the stream answered', async () => {
    const controller = new McpServersController(mirror().face, vi.fn(), vi.fn(), vi.fn())
    await controller.load()
    expect(controller.store.getSnapshot().status).toBe('loading')
    controller.accept(views)
    expect(controller.store.getSnapshot()).toMatchObject({ status: 'ready', rows: [{ name: 'notion' }, { name: 'from-plugin' }] })
  })

  it('reports unavailable when the manager namespace is not served', async () => {
    const { controller } = await ready(mirror({ served: false }))
    expect(controller.store.getSnapshot()).toMatchObject({ status: 'unavailable', rows: [] })
  })

  it('reports a mirror read failure', async () => {
    const controller = new McpServersController(mirror({ error: 'offline' }).face, vi.fn(), vi.fn(), vi.fn())
    await controller.load()
    expect(controller.store.getSnapshot()).toMatchObject({ status: 'error', error: 'offline' })
  })

  it('writes servers.<name>.enabled under the current revision and folds the answer back', async () => {
    const { controller, mutate, acceptView } = await ready()
    expect(await controller.setEnabled('notion', false)).toEqual({ kind: 'done' })
    expect(mutate).toHaveBeenCalledWith([{ op: 'set', path: ['servers', 'notion', 'enabled'], value: false }], 4)
    expect(acceptView).toHaveBeenCalledOnce()
    expect(controller.store.getSnapshot()).toMatchObject({ busy: null, rows: [{ name: 'notion', enabled: false }, {}] })
  })

  it('refuses to write a plugin-registered or read-only entry', async () => {
    const { controller, mutate } = await ready()
    expect(await controller.setEnabled('from-plugin', false)).toEqual({ kind: 'failed', message: '' })
    const readOnly = await ready(mirror({ writable: false }))
    expect(await readOnly.controller.setEnabled('notion', false)).toEqual({ kind: 'failed', message: '' })
    expect(mutate).not.toHaveBeenCalled()
    expect(readOnly.mutate).not.toHaveBeenCalled()
  })

  it('returns the Host message of a refused write without folding a view', async () => {
    const { controller, mutate, acceptView } = await ready()
    mutate.mockResolvedValueOnce({ ok: false, error: { message: 'stale revision' } } as never)
    expect(await controller.setEnabled('notion', false)).toEqual({ kind: 'failed', message: 'stale revision' })
    expect(acceptView).not.toHaveBeenCalled()
  })

  it('restarts an enabled configured server through the manager Remote', async () => {
    const { controller, restart } = await ready()
    expect(await controller.reconnect('notion')).toEqual({ kind: 'done' })
    expect(restart).toHaveBeenCalledWith('notion')
    expect(await controller.reconnect('from-plugin')).toEqual({ kind: 'failed', message: '' })
    expect(restart).toHaveBeenCalledTimes(1)
  })

  it('allows one action at a time', async () => {
    const { controller, restart } = await ready()
    const gate = Promise.withResolvers<{ ok: true }>()
    restart.mockReturnValueOnce(gate.promise)
    const first = controller.reconnect('notion')
    expect(controller.store.getSnapshot().busy).toBe('notion')
    expect(await controller.setEnabled('notion', false)).toEqual({ kind: 'failed', message: '' })
    gate.resolve({ ok: true })
    expect(await first).toEqual({ kind: 'done' })
  })

  describe('server writes', () => {
    const draft = (name: string, headers: ServerDraft['headers']): ServerDraft => ({ name, url: 'https://mcp.example/new', headers })
    const secretHeader = { ...blankHeader(), name: 'Authorization', value: 'Bearer sk-live-123', secret: true }

    it('adds one servers.<name> entry that holds a credential template and no plaintext secret', async () => {
      const { controller, mutate, store } = await ready()
      expect(await controller.addServer(draft('new-app', [secretHeader]))).toEqual({ kind: 'done' })
      expect(store).toHaveBeenCalledExactlyOnceWith('MCP_NEW_APP_AUTHORIZATION', 'sk-live-123')
      expect(mutate).toHaveBeenCalledExactlyOnceWith([{
        op: 'set',
        path: ['servers', 'new-app'],
        value: {
          transport: 'streamable-http', url: 'https://mcp.example/new',
          headers: { Authorization: 'Bearer ${credential:MCP_NEW_APP_AUTHORIZATION}' }, enabled: true,
        },
      }], 4)
      expect(JSON.stringify(mutate.mock.calls)).not.toContain('sk-live-123')
    })

    it('writes nothing when a secret cannot be stored', async () => {
      const { controller, mutate, store } = await ready()
      store.mockResolvedValueOnce('credentials are locked')
      expect(await controller.addServer(draft('new-app', [secretHeader]))).toEqual({ kind: 'failed', message: 'credentials are locked' })
      expect(mutate).not.toHaveBeenCalled()
    })

    it('edits only url and headers of the named server and keeps a saved secret untouched', async () => {
      const { controller, mutate, store } = await ready()
      const saved = headerDraftOf('Authorization', 'Bearer ${credential:NOTION_TOKEN}')
      expect(await controller.editServer({ ...draft('notion', [saved]), url: 'https://mcp.example/v2' })).toEqual({ kind: 'done' })
      expect(store).not.toHaveBeenCalled()
      expect(mutate).toHaveBeenCalledExactlyOnceWith([
        { op: 'set', path: ['servers', 'notion', 'url'], value: 'https://mcp.example/v2' },
        { op: 'set', path: ['servers', 'notion', 'headers'], value: { Authorization: 'Bearer ${credential:NOTION_TOKEN}' } },
      ], 4)
    })

    it('imports every addable entry in one write and skips local command servers', async () => {
      const { controller, mutate, store } = await ready()
      const parsed = parseImport(JSON.stringify({ mcpServers: {
        local: { command: 'npx', args: ['x'] },
        remote: { url: 'https://r.example/mcp', headers: { 'X-Api-Key': 'abc' } },
      } }), controller.takenNames())
      if (!parsed.ok) throw new Error('expected a parsed document')
      expect(await controller.importServers(parsed.entries)).toEqual({ kind: 'done' })
      expect(store).toHaveBeenCalledExactlyOnceWith('MCP_REMOTE_X_API_KEY', 'abc')
      expect(mutate).toHaveBeenCalledExactlyOnceWith([{
        op: 'set',
        path: ['servers', 'remote'],
        value: {
          transport: 'streamable-http', url: 'https://r.example/mcp',
          headers: { 'X-Api-Key': '${credential:MCP_REMOTE_X_API_KEY}' }, enabled: true,
        },
      }], 4)
    })

    it('refuses an import with nothing to add', async () => {
      const { controller, mutate } = await ready()
      expect(await controller.importServers([])).toEqual({ kind: 'failed', message: '' })
      expect(mutate).not.toHaveBeenCalled()
    })

    it('deletes one remote entry and leaves its credential in place', async () => {
      const { controller, mutate, store } = await ready()
      expect(await controller.deleteServer('notion')).toEqual({ kind: 'done' })
      expect(mutate).toHaveBeenCalledExactlyOnceWith([{ op: 'unset', path: ['servers', 'notion'] }], 4)
      expect(store).not.toHaveBeenCalled()
    })

    it('refuses to edit or delete a plugin-registered server', async () => {
      const { controller, mutate } = await ready()
      expect(controller.draftFor('from-plugin')).toBeUndefined()
      expect(await controller.deleteServer('from-plugin')).toEqual({ kind: 'failed', message: '' })
      expect(mutate).not.toHaveBeenCalled()
    })

    it('seeds the edit form with the saved secret hidden and lists names to avoid', async () => {
      const { controller } = await ready()
      expect(controller.draftFor('notion')).toMatchObject({ name: 'notion', url: 'https://mcp.example/n', headers: [] })
      expect([...controller.takenNames('notion')]).toEqual(['from-plugin'])
    })
  })
})
