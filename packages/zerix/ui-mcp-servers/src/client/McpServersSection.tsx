/**
 * MCP Servers settings section: the live server list with a connect switch,
 * Reconnect, Edit and Delete per row, and the Add and Import dialogs for
 * remote servers. Header and environment values never reach the row list;
 * the edit dialog gets one remote entry's headers with secrets hidden.
 */

import { useCallback, useEffect, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { Button, IconPlusOutlineRegular, Modal, Switch } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { McpActionOutcome, McpServersController } from './controller.ts'
import type { McpServersKey } from './locales.ts'
import type { ServerRow } from './model.ts'
import { ImportDialog } from './ImportDialog.tsx'
import { ServerDialog } from './ServerDialog.tsx'
import type { ImportEntry, ServerDraft } from './server-form.ts'
import { draftOf } from './server-form.ts'
import styles from './McpServersSection.module.css'

/** Injected dependencies of {@link McpServersSection} (slot `inject`). */
export interface McpServersSectionInjected {
  /** The page controller. */
  controller: McpServersController
  hooks: {
    /** Page snapshot bound by the UI renderer as useSnapshot. */
    snapshot: McpServersController['store']
  }
  /** Section copy. */
  t: (key: McpServersKey, params?: Record<string, unknown>) => string
}

/** Props delivered by the slot outlet: the inject face spread flat. */
export type McpServersSectionProps = Partial<InjectFace<McpServersSectionInjected>>

function badgeClass(kind: ServerRow['status']['kind']): string {
  const base = styles['badge'] as string
  if (kind === 'connected') return `${base} ${styles['badgeConnected'] as string}`
  if (kind === 'failed') return `${base} ${styles['badgeFailed'] as string}`
  if (kind === 'waiting-credentials' || kind === 'waiting-authorization') return `${base} ${styles['badgeWaiting'] as string}`
  return base
}

/**
 * Render the MCP Servers section.
 * @param props - slot-delivered injected dependencies.
 * @returns the section, or null while the shell has not injected yet.
 */
export function McpServersSection(props: McpServersSectionProps): ReactNode {
  const { controller, useSnapshot, t } = props
  if (controller === undefined || useSnapshot === undefined || t === undefined) return null
  return <Loaded controller={controller} useSnapshot={useSnapshot} t={t} />
}

type DialogState =
  | { kind: 'add' } | { kind: 'import' } | { kind: 'edit'; draft: ServerDraft } | { kind: 'delete'; name: string } | undefined

function outcomeText(outcome: McpActionOutcome): string | undefined {
  return outcome.kind === 'failed' ? outcome.message : undefined
}

interface ServerRowCardProps {
  row: ServerRow
  idle: boolean
  controller: McpServersController
  t: InjectFace<McpServersSectionInjected>['t']
  report: (outcome: McpActionOutcome) => void
  clearFailure: () => void
  setDialog: Dispatch<SetStateAction<DialogState>>
}

function ServerRowCard({ row, idle, controller, t, report, clearFailure, setDialog }: ServerRowCardProps): ReactNode {
  const toggle = useCallback((next: boolean) => {
    clearFailure()
    void controller.setEnabled(row.name, next).then(report)
  }, [clearFailure, controller, report, row.name])
  const edit = useCallback(() => {
    const draft = controller.draftFor(row.name)
    if (draft !== undefined) setDialog({ kind: 'edit', draft })
  }, [controller, row.name, setDialog])
  const remove = useCallback(() => { setDialog({ kind: 'delete', name: row.name }) }, [row.name, setDialog])
  const reconnect = useCallback(() => {
    clearFailure()
    void controller.reconnect(row.name).then(report)
  }, [clearFailure, controller, report, row.name])
  return (
    <li className={styles['rowCard']}>
      <div className={styles['rowIdentity']}>
        <div className={styles['rowTitle']}>
          <span className={styles['rowName']}>{row.name}</span>
          <span className={styles['rowTag']}>
            {row.transport === undefined ? t('pluginOwned') : row.transport === 'stdio' ? t('transportStdio') : t('transportHttp')}
          </span>
          <span className={badgeClass(row.status.kind)}>
            {row.status.kind === 'connected'
              ? t('status.connected', { count: row.status.toolCount ?? 0 })
              : t(`status.${row.status.kind}`)}
          </span>
        </div>
        {row.target === '' ? null : <span className={styles['rowTarget']} title={row.target}>{row.target}</span>}
        {row.status.lastError === undefined ? null : <p className={styles['lastError']}>{row.status.lastError}</p>}
      </div>
      <span className={styles['rowActions']}>
        <Switch
          checked={row.enabled}
          disabled={!row.canToggle || !idle}
          label={t('toggle', { name: row.name })}
          onChange={toggle}
        />
        {row.owner === 'settings'
          ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={!idle || !row.canEdit}
              title={row.transport === 'stdio' ? t('editStdio') : undefined}
              aria-label={t('editLabel', { name: row.name })}
              onClick={edit}
            >
              {t('edit')}
            </Button>
          )
          : null}
        {row.canEdit
          ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={!idle}
              aria-label={t('deleteLabel', { name: row.name })}
              onClick={remove}
            >
              {t('delete')}
            </Button>
          )
          : null}
        {row.canRestart
          ? (
            <Button
              variant="outline"
              size="sm"
              disabled={!idle}
              aria-label={t('reconnectServer', { name: row.name })}
              onClick={reconnect}
            >
              {t('reconnect')}
            </Button>
          )
          : null}
      </span>
    </li>
  )
}

interface DeleteModalProps {
  name: string
  idle: boolean
  controller: McpServersController
  t: InjectFace<McpServersSectionInjected>['t']
  onClose: () => void
}

function DeleteModal({ name, idle, controller, t, onClose }: DeleteModalProps): ReactNode {
  const [deleteFailure, setDeleteFailure] = useState<string | undefined>(undefined)
  const close = useCallback(() => { if (idle) onClose() }, [idle, onClose])
  const confirm = useCallback(() => {
    setDeleteFailure(undefined)
    void controller.deleteServer(name).then((outcome) => {
      const message = outcomeText(outcome)
      if (message === undefined) onClose()
      else setDeleteFailure(message)
    })
  }, [controller, name, onClose])
  return (
    <Modal
      open
      onClose={close}
      title={t('deleteTitle', { name })}
      closeLabel={t('close')}
      description={t('deleteBody')}
      className={styles['dialog'] as string}
      footer={(
        <>
          <Button variant="outline" data-modal-autofocus disabled={!idle} onClick={onClose}>{t('cancel')}</Button>
          <Button
            variant="outline"
            className={styles['deleteConfirm']}
            disabled={!idle}
            onClick={confirm}
          >
            {t('deleteConfirm')}
          </Button>
        </>
      )}
    >
      <p className={styles['note']}>{t('deleteNote')}</p>
      {deleteFailure === undefined || deleteFailure === '' ? null : <p className={styles['error']} role="alert">{deleteFailure}</p>}
    </Modal>
  )
}

function Loaded({ controller, useSnapshot, t }: InjectFace<McpServersSectionInjected>): ReactNode {
  const state = useSnapshot(value => value)
  const [failure, setFailure] = useState<string | undefined>(undefined)
  const [dialog, setDialog] = useState<DialogState>(undefined)
  useEffect(() => { void controller.load() }, [controller])

  const report = useCallback((outcome: McpActionOutcome): void => {
    setFailure(outcome.kind === 'failed' && outcome.message !== '' ? t('actionFailed', { message: outcome.message }) : undefined)
  }, [t])
  const clearFailure = useCallback(() => { setFailure(undefined) }, [])
  const openAdd = useCallback(() => { setDialog({ kind: 'add' }) }, [])
  const openImport = useCallback(() => { setDialog({ kind: 'import' }) }, [])
  const closeDialog = useCallback(() => { setDialog(undefined) }, [])
  const saveAdd = useCallback(async (draft: ServerDraft) => outcomeText(await controller.addServer(draft)), [controller])
  const saveEdit = useCallback(async (draft: ServerDraft) => outcomeText(await controller.editServer(draft)), [controller])
  const saveImport = useCallback(
    async (entries: readonly ImportEntry[]) => outcomeText(await controller.importServers(entries)),
    [controller],
  )
  const header = (
    <>
      <h2 className={styles['title']}>{t('title')}</h2>
      <p className={styles['intro']}>{t('intro')}</p>
    </>
  )
  if (state.status === 'error') {
    return <div className={styles['section']}>{header}<p className={styles['error']} role="alert">{`${t('loadFailed')}: ${state.error ?? ''}`}</p></div>
  }
  if (state.status === 'unavailable') {
    return <div className={styles['section']}>{header}<p className={styles['notice']}>{t('unavailable')}</p></div>
  }
  if (state.status === 'loading') return <div className={styles['section']}>{header}<p className={styles['hint']}>{t('loading')}</p></div>

  const idle = state.busy === null
  return (
    <div className={styles['section']}>
      {header}
      <div className={styles['actions']}>
        <Button variant="primary" size="sm" disabled={!idle || !state.writable} onClick={openAdd}>
          <IconPlusOutlineRegular size={14} />{t('add')}
        </Button>
        <Button variant="outline" size="sm" disabled={!idle || !state.writable} onClick={openImport}>
          {t('import')}
        </Button>
      </div>
      <p className={styles['hint']}>{t('remoteOnlyNote')}</p>
      {failure === undefined ? null : <p className={styles['error']} role="alert">{failure}</p>}
      {state.rows.length === 0
        ? <div className={styles['empty']}><p className={styles['emptyText']}>{t('empty')}</p></div>
        : (
          <ul className={styles['rows']} aria-label={t('listLabel')}>
            {state.rows.map(row => (
              <ServerRowCard
                key={row.name}
                row={row}
                idle={idle}
                controller={controller}
                t={t}
                report={report}
                clearFailure={clearFailure}
                setDialog={setDialog}
              />
            ))}
          </ul>
        )}
      {dialog?.kind === 'add'
        ? (
          <ServerDialog
            initial={draftOf()}
            editing={false}
            taken={controller.takenNames()}
            onSave={saveAdd}
            onClose={closeDialog}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'edit'
        ? (
          <ServerDialog
            initial={dialog.draft}
            editing
            taken={controller.takenNames(dialog.draft.name)}
            onSave={saveEdit}
            onClose={closeDialog}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'import'
        ? (
          <ImportDialog
            existing={controller.takenNames()}
            onImport={saveImport}
            onClose={closeDialog}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'delete'
        ? (
          <DeleteModal name={dialog.name} idle={idle} controller={controller} t={t} onClose={closeDialog} />
        )
        : null}
    </div>
  )
}
