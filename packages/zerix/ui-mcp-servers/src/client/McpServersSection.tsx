/**
 * MCP Servers settings section: the live server list with a connect switch,
 * Reconnect, Edit and Delete per row, and the Add and Import dialogs for
 * remote servers. Header and environment values never reach the row list;
 * the edit dialog gets one remote entry's headers with secrets hidden.
 */

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, IconPlusOutlineRegular, Modal, Switch } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { McpActionOutcome, McpServersController } from './controller.ts'
import type { McpServersKey } from './locales.ts'
import type { ServerRow } from './model.ts'
import { ImportDialog } from './ImportDialog.tsx'
import { ServerDialog } from './ServerDialog.tsx'
import type { ServerDraft } from './server-form.ts'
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

function Loaded({ controller, useSnapshot, t }: InjectFace<McpServersSectionInjected>): ReactNode {
  const state = useSnapshot(value => value)
  const [failure, setFailure] = useState<string | undefined>(undefined)
  const [dialog, setDialog] = useState<
    { kind: 'add' } | { kind: 'import' } | { kind: 'edit'; draft: ServerDraft } | { kind: 'delete'; name: string } | undefined
  >(undefined)
  const [deleteFailure, setDeleteFailure] = useState<string | undefined>(undefined)
  useEffect(() => { void controller.load() }, [controller])

  const report = (outcome: McpActionOutcome): void => {
    setFailure(outcome.kind === 'failed' && outcome.message !== '' ? t('actionFailed', { message: outcome.message }) : undefined)
  }
  const header = (
    <>
      <h2 className={styles['title']}>{t('title')}</h2>
      <p className={styles['intro']}>{t('intro')}</p>
    </>
  )
  const outcomeText = (outcome: McpActionOutcome): string | undefined => outcome.kind === 'failed' ? outcome.message : undefined
  const closeDialog = (): void => { setDialog(undefined); setDeleteFailure(undefined) }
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
        <Button variant="primary" size="sm" disabled={!idle || !state.writable} onClick={() => { setDialog({ kind: 'add' }) }}>
          <IconPlusOutlineRegular size={14} />{t('add')}
        </Button>
        <Button variant="outline" size="sm" disabled={!idle || !state.writable} onClick={() => { setDialog({ kind: 'import' }) }}>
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
              <li className={styles['rowCard']} key={row.name}>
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
                    onChange={(next) => { setFailure(undefined); void controller.setEnabled(row.name, next).then(report) }}
                  />
                  {row.owner === 'settings'
                    ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!idle || !row.canEdit}
                        title={row.transport === 'stdio' ? t('editStdio') : undefined}
                        aria-label={t('editLabel', { name: row.name })}
                        onClick={() => {
                          const draft = controller.draftFor(row.name)
                          if (draft !== undefined) setDialog({ kind: 'edit', draft })
                        }}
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
                        onClick={() => { setDeleteFailure(undefined); setDialog({ kind: 'delete', name: row.name }) }}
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
                        onClick={() => { setFailure(undefined); void controller.reconnect(row.name).then(report) }}
                      >
                        {t('reconnect')}
                      </Button>
                    )
                    : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      {dialog?.kind === 'add'
        ? (
          <ServerDialog
            initial={draftOf()}
            editing={false}
            taken={controller.takenNames()}
            onSave={async draft => outcomeText(await controller.addServer(draft))}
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
            onSave={async draft => outcomeText(await controller.editServer(draft))}
            onClose={closeDialog}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'import'
        ? (
          <ImportDialog
            existing={controller.takenNames()}
            onImport={async entries => outcomeText(await controller.importServers(entries))}
            onClose={closeDialog}
            t={t}
          />
        )
        : null}
      {dialog?.kind === 'delete'
        ? (
          <Modal
            open
            onClose={() => { if (idle) closeDialog() }}
            title={t('deleteTitle', { name: dialog.name })}
            closeLabel={t('close')}
            description={t('deleteBody')}
            className={styles['dialog'] as string}
            footer={(
              <>
                <Button variant="outline" data-modal-autofocus disabled={!idle} onClick={closeDialog}>{t('cancel')}</Button>
                <Button
                  variant="outline"
                  className={styles['deleteConfirm']}
                  disabled={!idle}
                  onClick={() => {
                    setDeleteFailure(undefined)
                    void controller.deleteServer(dialog.name).then((outcome) => {
                      const message = outcomeText(outcome)
                      if (message === undefined) closeDialog()
                      else setDeleteFailure(message)
                    })
                  }}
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
        : null}
    </div>
  )
}
