/** Add/edit dialog of one MCP server; secret values are write-only. */

import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, IconCloseOutlineRegular, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import { draftOf, validateDraft } from './model.ts'
import type { DraftIssue, PairDraft, ServerDraft, ServerRecord, Transport } from './model.ts'
import type { McpKey } from './locales.ts'
import styles from './McpSection.module.css'

/** Props of {@link ServerDialog}. */
export interface ServerDialogProps {
  /** The server being edited; omitted for a new server. */
  record?: ServerRecord
  /** Names used by the other servers. */
  taken: ReadonlySet<string>
  /** Persist the draft. Resolves with a failure message, or undefined once saved. */
  onSave: (draft: ServerDraft) => Promise<string | undefined>
  onClose: () => void
  t: (key: McpKey, params?: Record<string, unknown>) => string
}

interface PairsProps {
  label: string
  pairs: readonly PairDraft[]
  issues: readonly DraftIssue[]
  disabled: boolean
  onChange: (pairs: readonly PairDraft[]) => void
  t: ServerDialogProps['t']
}

function Pairs({ label, pairs, issues, disabled, onChange, t }: PairsProps): ReactNode {
  const groupId = useId()
  const update = (index: number, patch: Partial<PairDraft>): void => {
    onChange(pairs.map((pair, position) => position === index ? { ...pair, ...patch } : pair))
  }
  return (
    <fieldset className={styles['field']} aria-describedby={issues.length > 0 ? `${groupId}-error` : undefined}>
      <legend className={styles['fieldLabel']}>{label}</legend>
      <div className={styles['pairs']}>
        {pairs.map((pair, index) => (
          // Rows have no identity beyond their position; stored keys are read-only, so a position is stable.
          <div className={styles['pair']} key={index}>
            <input
              className={styles['input']}
              aria-label={`${t('pairKey')} ${String(index + 1)}`}
              value={pair.key}
              readOnly={pair.stored}
              disabled={disabled}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => { update(index, { key: event.target.value }) }}
            />
            <input
              className={styles['input']}
              type="password"
              aria-label={`${t('pairValue')} ${String(index + 1)}`}
              placeholder={pair.stored ? t('pairValueStored') : ''}
              value={pair.value}
              disabled={disabled}
              autoComplete="new-password"
              spellCheck={false}
              onChange={(event) => { update(index, { value: event.target.value }) }}
            />
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              aria-label={t('pairRemove', { index: index + 1 })}
              onClick={() => { onChange(pairs.filter((_pair, position) => position !== index)) }}
            >
              <IconCloseOutlineRegular size={14} />
            </Button>
          </div>
        ))}
        <div>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => { onChange([...pairs, { key: '', value: '', stored: false }]) }}
          >
            {t('pairAdd')}
          </Button>
        </div>
      </div>
      {issues.length > 0
        ? (
          <p className={styles['error']} id={`${groupId}-error`} role="alert">
            {[...new Set(issues.map(issue => issue.error))].map(error => t(`error.${error}`)).join(' ')}
          </p>
        )
        : null}
    </fieldset>
  )
}

/**
 * Render the add/edit dialog. It mounts per use, so closing discards the draft.
 * @param props - the server being edited, taken names, the save callback and copy.
 * @returns the modal with the form.
 */
export function ServerDialog({ record, taken, onSave, onClose, t }: ServerDialogProps): ReactNode {
  const formId = useId()
  const [draft, setDraft] = useState<ServerDraft>(() => draftOf(record))
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string | undefined>(undefined)
  const issues = validateDraft(draft, taken)
  const shown = (field: DraftIssue['field']): DraftIssue[] => submitted ? issues.filter(issue => issue.field === field) : []
  const set = (patch: Partial<ServerDraft>): void => { setDraft(previous => ({ ...previous, ...patch })) }
  const close = (): void => { if (!saving) onClose() }

  const submit = (): void => {
    setSubmitted(true)
    if (issues.length > 0 || saving) return
    setSaving(true)
    setFailure(undefined)
    void onSave(draft).then((message) => {
      if (message === undefined) onClose()
      else setFailure(message)
    }).finally(() => { setSaving(false) })
  }

  const fieldError = (field: DraftIssue['field']): ReactNode => {
    const first = shown(field)[0]
    return first === undefined ? null : <p className={styles['error']} id={`${formId}-${field}-error`} role="alert">{t(`error.${first.error}`)}</p>
  }
  const describedBy = (field: DraftIssue['field']): string | undefined =>
    shown(field).length > 0 ? `${formId}-${field}-error` : undefined

  return (
    <Modal
      open
      onClose={close}
      title={record === undefined ? t('formTitleAdd') : t('formTitleEdit', { name: record.name })}
      closeLabel={t('close')}
      className={styles['dialog'] as string}
      footer={(
        <>
          <Button variant="outline" disabled={saving} onClick={close}>{t('cancel')}</Button>
          <Button variant="primary" type="submit" form={formId} disabled={saving}>
            {saving ? t('saving') : t('save')}
          </Button>
        </>
      )}
    >
      <form
        id={formId}
        className={styles['dialogBody']}
        noValidate
        onSubmit={(event) => { event.preventDefault(); submit() }}
      >
        <div className={styles['field']}>
          <label className={styles['fieldLabel']} htmlFor={`${formId}-name`}>{t('name')}</label>
          <input
            id={`${formId}-name`}
            className={styles['input']}
            value={draft.name}
            disabled={saving}
            autoComplete="off"
            spellCheck={false}
            maxLength={64}
            aria-invalid={shown('name').length > 0}
            aria-describedby={[`${formId}-name-hint`, describedBy('name')].filter(Boolean).join(' ')}
            data-modal-autofocus
            onChange={(event) => { set({ name: event.target.value }) }}
          />
          <p className={styles['hint']} id={`${formId}-name-hint`}>{t('nameHint')}</p>
          {fieldError('name')}
        </div>
        <div className={styles['field']}>
          <label className={styles['fieldLabel']} htmlFor={`${formId}-transport`}>{t('transport')}</label>
          <select
            id={`${formId}-transport`}
            className={styles['input']}
            value={draft.transport}
            disabled={saving}
            onChange={(event) => { set({ transport: event.target.value as Transport }) }}
          >
            <option value="stdio">{t('transportStdio')}</option>
            <option value="streamable-http">{t('transportHttp')}</option>
          </select>
        </div>
        {draft.transport === 'stdio'
          ? (
            <>
              <div className={styles['field']}>
                <label className={styles['fieldLabel']} htmlFor={`${formId}-command`}>{t('command')}</label>
                <input
                  id={`${formId}-command`}
                  className={styles['input']}
                  value={draft.command}
                  placeholder={t('commandPlaceholder')}
                  disabled={saving}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={shown('command').length > 0}
                  aria-describedby={describedBy('command')}
                  onChange={(event) => { set({ command: event.target.value }) }}
                />
                {fieldError('command')}
              </div>
              <div className={styles['field']}>
                <label className={styles['fieldLabel']} htmlFor={`${formId}-args`}>{t('args')}</label>
                <textarea
                  id={`${formId}-args`}
                  className={styles['input']}
                  rows={Math.min(8, Math.max(3, draft.argsText.split('\n').length))}
                  value={draft.argsText}
                  disabled={saving}
                  spellCheck={false}
                  aria-describedby={`${formId}-args-hint`}
                  onChange={(event) => { set({ argsText: event.target.value }) }}
                />
                <p className={styles['hint']} id={`${formId}-args-hint`}>{t('argsHint')}</p>
              </div>
              <div className={styles['field']}>
                <label className={styles['fieldLabel']} htmlFor={`${formId}-cwd`}>{t('cwd')}</label>
                <input
                  id={`${formId}-cwd`}
                  className={styles['input']}
                  value={draft.cwd}
                  placeholder={t('cwdPlaceholder')}
                  disabled={saving}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => { set({ cwd: event.target.value }) }}
                />
              </div>
              <Pairs
                label={t('env')}
                pairs={draft.env}
                issues={shown('env')}
                disabled={saving}
                onChange={(env) => { set({ env }) }}
                t={t}
              />
            </>
          )
          : (
            <>
              <div className={styles['field']}>
                <label className={styles['fieldLabel']} htmlFor={`${formId}-url`}>{t('url')}</label>
                <input
                  id={`${formId}-url`}
                  className={styles['input']}
                  type="url"
                  value={draft.url}
                  placeholder={t('urlPlaceholder')}
                  disabled={saving}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={shown('url').length > 0}
                  aria-describedby={describedBy('url')}
                  onChange={(event) => { set({ url: event.target.value }) }}
                />
                {fieldError('url')}
              </div>
              <Pairs
                label={t('headers')}
                pairs={draft.headers}
                issues={shown('headers')}
                disabled={saving}
                onChange={(headers) => { set({ headers }) }}
                t={t}
              />
            </>
          )}
        <p className={styles['note']}>{t('secretNote')}</p>
        {failure === undefined ? null : <p className={styles['error']} role="alert">{failure}</p>}
      </form>
    </Modal>
  )
}
