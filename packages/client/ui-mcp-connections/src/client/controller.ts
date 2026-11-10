/**
 * MCP connections page controller. The server list derives from the shared
 * settings describe mirror; writes carry the descriptor revision and fold the
 * Host's answer back into the mirror.
 */

import type { SettingsNamespaceView, SettingsPathOpView } from '@deepseek-ai/dsh-api-remotes/client'
import { createSnapshotStore, type SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SettingsDescribeFace } from '@deepseek-ai/dsh-client-ui-settings/client'
import { MCP_SETTINGS_NS, serversOf, type ServerRecord } from './model.ts'

/** Page snapshot. */
export interface McpState {
  /** `unavailable`: the Host entry is not mounted, so the list cannot be edited. */
  status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'
  error: string | null
  /** Whether the profile accepts writes. */
  writable: boolean
  /** Descriptor revision the next write is checked against. */
  revision: number
  servers: readonly ServerRecord[]
  /** A write is in flight. */
  saving: boolean
}

/** Outcome of one write. */
export type McpWriteOutcome =
  | { kind: 'written' }
  | { kind: 'conflict' | 'refused'; message: string }

/** Wire write of the namespace; resolves with the new view or a failure. */
export type McpMutate = (
  ops: SettingsPathOpView[], revision: number,
) => Promise<{ ok: true; value: SettingsNamespaceView } | { ok: false; error: { code: string; message: string } }>

/** Follows the mirror and serializes writes. */
export class McpConnectionsController {
  /** Page snapshot consumed through a bound selector hook. */
  readonly store: SnapshotStore<McpState> = createSnapshotStore<McpState>({
    status: 'idle', error: null, writable: false, revision: 0, servers: [], saving: false,
  })

  private following: (() => void) | undefined
  private disposed = false

  /**
   * @param describeFace - the shared mirror's read/fold face.
   * @param mutate - the namespace write bound to `remote.settings.mutate`.
   */
  constructor(private readonly describeFace: SettingsDescribeFace, private readonly mutate: McpMutate) {}

  /**
   * Begin following the mirror (idempotent) and reflect its current answer.
   * @returns settlement once the snapshot reflects the mirror.
   */
  async load(): Promise<void> {
    if (this.disposed) return
    this.following ??= this.describeFace.subscribe(() => { this.derive() })
    this.store.update((state) => {
      state.status = state.status === 'ready' ? 'ready' : 'loading'
      state.error = null
    })
    await this.describeFace.ensure()
    this.derive()
  }

  /**
   * Apply path ops to the server list. Concurrent writes are refused while one is in flight.
   * @param ops - path ops built by the model helpers.
   * @returns the outcome; the snapshot also carries success through the folded view.
   */
  async write(ops: SettingsPathOpView[]): Promise<McpWriteOutcome> {
    const state = this.store.getSnapshot()
    if (!state.writable || state.status !== 'ready' || state.saving) {
      return { kind: 'refused', message: '' }
    }
    this.store.update((draft) => { draft.saving = true })
    try {
      const response = await this.mutate(ops, state.revision)
      if (!response.ok) {
        return { kind: response.error.code === 'settings/conflict' ? 'conflict' : 'refused', message: response.error.message }
      }
      this.describeFace.acceptView(response.value)
      return { kind: 'written' }
    } finally {
      this.store.update((draft) => { draft.saving = false })
      this.derive()
    }
  }

  /** Stop following the mirror. */
  dispose(): void {
    this.disposed = true
    this.following?.()
    this.following = undefined
  }

  private derive(): void {
    if (this.disposed) return
    const mirrored = this.describeFace.getSnapshot()
    if (mirrored.view === undefined) {
      if (mirrored.error !== null) {
        const { error } = mirrored
        this.store.update((state) => {
          state.status = 'error'
          state.error = error
        })
      }
      return
    }
    const view = mirrored.view.namespaces.find(entry => entry.ns === MCP_SETTINGS_NS)
    const { writable } = mirrored.view
    this.store.update((state) => {
      state.error = null
      state.writable = writable
      if (view === undefined) {
        state.status = 'unavailable'
        state.servers = []
        return
      }
      state.status = 'ready'
      state.revision = view.revision
      state.servers = serversOf(view)
    })
  }
}
