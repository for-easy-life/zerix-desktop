/**
 * MCP connections settings section: the configured servers with enable,
 * edit and delete controls, plus the add and import dialogs. Every write goes
 * through the controller as path ops under the descriptor revision.
 */

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, IconPlusOutlineRegular, Modal, Switch } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import type { McpConnectionsController, McpWriteOutcome } from './controller.ts'
import { ImportDialog } from './ImportDialog.tsx'
import type { McpKey } from './locales.ts'
import { appendOps, editOps, enabledOps, newServerOf, removeOps } from './model.ts'
import type { NewServer, ServerDraft, ServerRecord } from './model.ts'
import { ServerDialog } from './ServerDialog.tsx'
import styles from './McpSection.module.css'

/** Injected dependencies of {@link McpSection} (slot `inject`). */
export interface McpSectionInjected {
  /** The page controller (loaded on mount, refreshed through the settings mirror). */
  controller: McpConnectionsController
  hooks: {
    /** Page snapshot bound by the UI renderer as useSnapshot. */
    snapshot: McpConnectionsController['store']
  }
  /** Section copy. */
  t: (key: McpKey, params?: Record<string, unknown>) => string
}

/** Props delivered by the slot outlet: the inject face spread flat. */
export type McpSectionProps = Partial<InjectFace<McpSectionInjected>>

type Dialog =
  | { kind: 'add' }
  | { kind: 'edit'; record: ServerRecord }
  | { kind: 'import' }

/**
 * Failure text of a write.
 * @param outcome - the write's result.
 * @param t - copy.
 * @returns undefined once written, else the localized failure.
 */
function failureOf(outcome: McpWriteOutcome, t: McpSectionInjected['t']): string | undefined {
  switch (outcome.kind) {
    case 'written': return undefined
    case 'conflict': return t('conflict')
    case 'refused': return t('saveFailed', { message: outcome.message })
    default: return outcome satisfies never
  }
}

/**
 * Render the MCP connections section.
 * @param props - slot-delivered injected dependencies.
 * @returns the section, or null while the shell has not injected yet.
 */
export function McpSection(props: McpSectionProps): ReactNode {
  const { controller, useSnapshot, t } = props
  if (controller === undefined || useSnapshot === undefined || t === undefined) return null
  return <Loaded controller={controller} useSnapshot={useSnapshot} t={t} />
}

function Loaded({ controller, useSnapshot, t }: InjectFace<McpSectionInjected>): ReactNode {
  const state = useSnapshot(value => value)
  const [dialog, setDialog] = useState<Dialog | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<ServerRecord | undefined>(undefined)
  const [deleteFailure, setDeleteFailure] = useState<string | undefined>(undefined)
  const [rowFailure, setRowFailure] = useState<string | undefined>(undefined)
  const names = useMemo(() => new Set(state.servers.map(server => server.name)), [state.servers])

  useEffect(() => { void controller.load() }, [controller])

  const editable = state.writable && state.status === 'ready' && !state.saving

  if (state.status === 'error') {
    return (
      <div className={styles['section']}>
        <p className={styles['error']} role="alert">{`${t('loadFailed')}: ${state.error ?? ''}`}</p>
        <div className={styles['actions']}>
          <Button variant="outline" onClick={() => { void controller.load() }}>{t('retry')}</Button>
        </div>
      </div>
    )
  }

  const header = (
    <>
      <h2 className={styles['title']}>{t('title')}</h2>
      <p className={styles['intro']}>{t('intro')}</p>
      <p className={styles['hint']}>{t('hint')}</p>
    </>
  )
  if (state.status === 'idle' || state.status === 'loading') return <div className={styles['section']}>{header}</div>
  if (state.status === 'unavailable') {
    return <div className={styles['section']}>{header}<p className={styles['notice']}>{t('unavailable')}</p></div>
  }

  const save = async (draft: ServerDraft, record: ServerRecord | undefined): Promise<string | undefined> => {
    const ops = record === undefined ? appendOps(state.servers.length, [newServerOf(draft)]) : editOps(record, draft)
    if (ops.length === 0) return undefined
    return failureOf(await controller.write(ops), t)
  }
  const importServers = async (servers: readonly NewServer[]): Promise<string | undefined> =>
    failureOf(await controller.write(appendOps(state.servers.length, servers)), t)
  const toggle = (record: ServerRecord, enabled: boolean): void => {
    setRowFailure(undefined)
    void controller.write(enabledOps(record.index, enabled)).then((outcome) => { setRowFailure(failureOf(outcome, t)) })
  }
  const confirmDelete = (): void => {
    if (deleteTarget === undefined || !editable) return
    setDeleteFailure(undefined)
    void controller.write(removeOps(deleteTarget.index)).then((outcome) => {
      const failure = failureOf(outcome, t)
      if (failure === undefined) setDeleteTarget(undefined)
      else setDeleteFailure(failure)
    })
  }
  const closeDelete = (): void => {
    if (state.saving) return
    setDeleteTarget(undefined)
    setDeleteFailure(undefined)
  }

  const addButtons = (
    <div className={styles['actions']}>
      <Button variant="outline" icon={<IconPlusOutlineRegular size={14} />} disabled={!editable} onClick={() => { setDialog({ kind: 'add' }) }}>
        {t('add')}
      </Button>
      <Button variant="outline" disabled={!editable} onClick={() => { setDialog({ kind: 'import' }) }}>
        {t('import')}
      </Button>
    </div>
  )

  return (
    <div className={styles['section']}>
      {header}
      {state.writable ? null : <p className={styles['notice']}>{t('readOnly')}</p>}
      {rowFailure === undefined ? null : <p className={styles['error']} role="alert">{rowFailure}</p>}
      {state.servers.length === 0
        ? (
          <div className={styles['empty']}>
            <p className={styles['emptyText']}>{t('empty')}</p>
            {addButtons}
          </div>
        )
        : (
          <>
            <ul className={styles['rows']} aria-label={t('listLabel')}>
              {state.servers.map(record => (
                <li className={styles['rowCard']} key={record.index}>
                  <div className={styles['rowIdentity']}>
                    <div className={styles['rowTitle']}>
                      <span className={styles['rowName']}>{record.name}</span>
                      <span className={styles['rowTag']}>
                        {record.transport === 'stdio' ? t('transportStdio') : t('transportHttp')}
                      </span>
                    </div>
                    <span className={styles['rowTarget']} title={record.transport === 'stdio' ? record.command : record.url}>
                      {record.transport === 'stdio' ? [record.command, ...record.args].join(' ') : record.url}
                    </span>
                  </div>
                  <span className={styles['rowActions']}>
                    <Switch
                      checked={record.enabled}
                      disabled={!editable}
                      label={t('toggle', { name: record.name })}
                      onChange={(next) => { toggle(record, next) }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!editable}
                      aria-label={t('editServer', { name: record.name })}
                      onClick={() => { setDialog({ kind: 'edit', record }) }}
                    >
                      {t('edit')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={styles['danger']}
                      disabled={!editable}
                      aria-label={t('removeServer', { name: record.name })}
                      onClick={() => { setDeleteFailure(undefined); setDeleteTarget(record) }}
                    >
                      {t('remove')}
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
            {addButtons}
          </>
        )}
      {dialog?.kind === 'add' || dialog?.kind === 'edit'
        ? (
          <ServerDialog
            key={dialog.kind === 'edit' ? dialog.record.name : 'add'}
            {...dialog.kind === 'edit' ? { record: dialog.record } : {}}
            taken={dialog.kind === 'edit' ? new Set([...names].filter(name => name !== dialog.record.name)) : names}
            onSave={draft => save(draft, dialog.kind === 'edit' ? dialog.record : undefined)}
            onClose={() => { setDialog(undefined) }}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'import'
        ? <ImportDialog existing={names} onImport={importServers} onClose={() => { setDialog(undefined) }} t={t} />
        : null}
      <Modal
        open={deleteTarget !== undefined}
        onClose={closeDelete}
        title={deleteTarget === undefined ? '' : t('deleteTitle', { name: deleteTarget.name })}
        closeLabel={t('close')}
        description={deleteTarget === undefined ? '' : t('deleteDescription', { name: deleteTarget.name })}
        className={styles['dialog'] as string}
        footer={(
          <>
            <Button variant="outline" data-modal-autofocus disabled={state.saving} onClick={closeDelete}>{t('cancel')}</Button>
            <Button variant="outline" className={styles['deleteConfirm']} disabled={state.saving} onClick={confirmDelete}>
              {deleteTarget === undefined ? '' : state.saving ? t('deleting') : t('deleteConfirm', { name: deleteTarget.name })}
            </Button>
          </>
        )}
      >
        {deleteFailure === undefined ? null : <p className={styles['error']} role="alert">{deleteFailure}</p>}
      </Modal>
    </div>
  )
}
