/**
 * MCP Servers page controller. Live status comes from the manager's `watch`
 * stream; entry fields and the revision come from the shared settings describe
 * mirror. Writes are `servers.<name>` ops through the Settings Remote (enable,
 * add, edit, import, delete of `streamable-http` entries), secret header values
 * through the Credentials Remote, and `restart` through the manager Remote.
 */

import type { McpManagedServerView, SettingsNamespaceView, SettingsPathOpView } from '@deepseek-ai/dsh-api-remotes/client'
import { createSnapshotStore, type SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SettingsDescribeFace } from '@deepseek-ai/dsh-client-ui-settings/client'
import { enabledOps, MANAGER_SETTINGS_NS, remoteEntryOf, rowsOf, type ServerRow } from './model.ts'
import {
  addOps, deleteOps, draftOf, editOps, planOf, type ImportEntry, type ServerDraft, type ServerPlan,
} from './server-form.ts'

/** Page snapshot. */
export interface McpServersState {
  /** `unavailable`: the Host serves no `mcp-manager` namespace. */
  status: 'loading' | 'ready' | 'unavailable' | 'error'
  error: string | null
  rows: readonly ServerRow[]
  /** Server whose write or restart is in flight. */
  busy: string | null
  /** The profile accepts settings writes: Add, Import, Edit, and Delete apply. */
  writable: boolean
}

/** Outcome of one row action; `message` is Host diagnostic text. */
export type McpActionOutcome = { kind: 'done' } | { kind: 'failed'; message: string }

/** Wire write of the manager namespace. */
export type McpMutate = (
  ops: SettingsPathOpView[], revision: number,
) => Promise<{ ok: true; value: SettingsNamespaceView } | { ok: false; error: { message: string } }>

/** Wire call of `mcpManager.restart`. */
export type McpRestart = (name: string) => Promise<{ ok: true } | { ok: false; error: { message: string } }>

/** Wire call of `credentials.set`; resolves with a failure message, or undefined once stored. */
export type McpStoreCredential = (ref: string, value: string) => Promise<string | undefined>

/** Follows the live stream and the settings mirror, and serializes row actions. */
export class McpServersController {
  /** Page snapshot consumed through a bound selector hook. */
  readonly store: SnapshotStore<McpServersState> = createSnapshotStore<McpServersState>({
    status: 'loading', error: null, rows: [], busy: null, writable: false,
  })

  private views: readonly McpManagedServerView[] | undefined
  private revision = 0
  private value: unknown
  private writable = false
  private served = false
  private following: (() => void) | undefined
  private disposed = false

  /**
   * @param describeFace - the shared settings mirror.
   * @param mutate - `remote.settings.mutate` bound to the manager namespace.
   * @param restart - `remote.mcpManager.restart`.
   * @param storeCredential - `remote.credentials.set`; holds every secret header value.
   */
  constructor(
    private readonly describeFace: SettingsDescribeFace,
    private readonly mutate: McpMutate,
    private readonly restart: McpRestart,
    private readonly storeCredential: McpStoreCredential,
  ) {}

  /**
   * Begin following the settings mirror (idempotent).
   * @returns settlement once the mirror holds an answer.
   */
  async load(): Promise<void> {
    if (this.disposed) return
    this.following ??= this.describeFace.subscribe(() => { this.derive() })
    await this.describeFace.ensure()
    this.derive()
  }

  /**
   * Take one complete server list from the `watch` stream.
   * @param views - the manager's current list.
   */
  accept(views: readonly McpManagedServerView[]): void {
    this.views = views
    this.derive()
  }

  /**
   * Record that the stream failed for good.
   * @param message - diagnostic text.
   */
  streamFailed(message: string): void {
    if (this.disposed) return
    this.store.update((state) => {
      state.status = 'error'
      state.error = message
    })
  }

  /**
   * Connect or disconnect a settings-owned server.
   * @param name - the `servers` key.
   * @param enabled - requested `enabled` value.
   * @returns the outcome; a refused request (unknown, read-only, or busy) reports `failed` with empty text.
   */
  async setEnabled(name: string, enabled: boolean): Promise<McpActionOutcome> {
    const row = this.store.getSnapshot().rows.find(candidate => candidate.name === name)
    if (row === undefined || !row.canToggle) return { kind: 'failed', message: '' }
    return this.run(name, async () => {
      return this.commit(enabledOps(name, enabled))
    })
  }

  /**
   * Rebuild one enabled server's connection.
   * @param name - the server key.
   * @returns the outcome; a refused request reports `failed` with empty text.
   */
  async reconnect(name: string): Promise<McpActionOutcome> {
    const row = this.store.getSnapshot().rows.find(candidate => candidate.name === name)
    if (row === undefined || !row.canRestart) return { kind: 'failed', message: '' }
    return this.run(name, async () => {
      const response = await this.restart(name)
      return response.ok ? { kind: 'done' } : { kind: 'failed', message: response.error.message }
    })
  }

  /**
   * Seed the edit form from the settings value.
   * @param name - the `servers` key.
   * @returns the draft (secret header values hidden), or undefined when the entry is not an editable remote server.
   */
  draftFor(name: string): ServerDraft | undefined {
    if (!this.store.getSnapshot().rows.some(row => row.name === name && row.canEdit)) return undefined
    const entry = remoteEntryOf(this.value, name)
    return entry === undefined ? undefined : draftOf(entry)
  }

  /**
   * Names a new or imported server cannot take.
   * @param except - the server being edited, whose own name stays usable.
   * @returns every listed server name, plugin-registered ones included.
   */
  takenNames(except?: string): ReadonlySet<string> {
    return new Set(this.store.getSnapshot().rows.map(row => row.name).filter(name => name !== except))
  }

  /**
   * Add a remote server.
   * @param draft - a validated draft.
   * @returns the outcome; `failed` carries Host diagnostic text.
   */
  addServer(draft: ServerDraft): Promise<McpActionOutcome> {
    const plan = planOf(draft)
    return this.write(plan.name, [plan], addOps)
  }

  /**
   * Replace the URL and headers of a remote server; its other fields stay.
   * @param draft - a validated draft of an existing entry.
   * @returns the outcome.
   */
  editServer(draft: ServerDraft): Promise<McpActionOutcome> {
    const plan = planOf(draft)
    return this.write(plan.name, [plan], editOps)
  }

  /**
   * Add the addable entries of a parsed import in one write.
   * @param entries - parsed import entries; those not `add` are ignored.
   * @returns the outcome.
   */
  importServers(entries: readonly ImportEntry[]): Promise<McpActionOutcome> {
    const plans = entries.flatMap(entry => entry.status === 'add' ? [planOf(entry.draft)] : [])
    return this.write('', plans, addOps)
  }

  /**
   * Remove a remote server's entry. Its credential references stay in the credentials store.
   * @param name - the `servers` key.
   * @returns the outcome; a refused request reports `failed` with empty text.
   */
  async deleteServer(name: string): Promise<McpActionOutcome> {
    if (!this.store.getSnapshot().rows.some(row => row.name === name && row.canEdit)) return { kind: 'failed', message: '' }
    return this.run(name, () => this.commit(deleteOps(name)))
  }

  /** Stop following the mirror. */
  dispose(): void {
    this.disposed = true
    this.following?.()
    this.following = undefined
  }

  /** Store each plan's secrets, then write all entries at once; no entry is written after a failed store. */
  private write(
    busyName: string, plans: readonly ServerPlan[], ops: (plan: ServerPlan) => SettingsPathOpView[],
  ): Promise<McpActionOutcome> {
    if (plans.length === 0) return Promise.resolve({ kind: 'failed', message: '' })
    return this.run(busyName === '' ? (plans[0] as ServerPlan).name : busyName, async () => {
      for (const credential of plans.flatMap(plan => plan.credentials)) {
        const failure = await this.storeCredential(credential.ref, credential.value)
        if (failure !== undefined) return { kind: 'failed', message: failure }
      }
      return this.commit(plans.flatMap(plan => ops(plan)))
    })
  }

  private async commit(ops: SettingsPathOpView[]): Promise<McpActionOutcome> {
    const response = await this.mutate(ops, this.revision)
    if (!response.ok) return { kind: 'failed', message: response.error.message }
    this.describeFace.acceptView(response.value)
    return { kind: 'done' }
  }

  private async run(name: string, action: () => Promise<McpActionOutcome>): Promise<McpActionOutcome> {
    if (this.store.getSnapshot().busy !== null) return { kind: 'failed', message: '' }
    this.store.update((state) => { state.busy = name })
    try {
      return await action()
    } finally {
      this.store.update((state) => { state.busy = null })
      this.derive()
    }
  }

  private derive(): void {
    if (this.disposed) return
    const mirrored = this.describeFace.getSnapshot()
    if (mirrored.view !== undefined) {
      const entry = mirrored.view.namespaces.find(candidate => candidate.ns === MANAGER_SETTINGS_NS)
      this.served = entry !== undefined
      this.writable = mirrored.view.writable
      this.revision = entry?.revision ?? 0
      this.value = entry?.value
    }
    const { views } = this
    this.store.update((state) => {
      if (mirrored.view === undefined && mirrored.error !== null) {
        state.status = 'error'
        state.error = mirrored.error
        return
      }
      if (mirrored.view === undefined) return
      if (!this.served) {
        state.status = 'unavailable'
        state.rows = []
        return
      }
      if (views === undefined) return
      state.error = null
      state.status = 'ready'
      state.writable = this.writable
      state.rows = rowsOf(views, this.value, this.writable)
    })
  }
}
