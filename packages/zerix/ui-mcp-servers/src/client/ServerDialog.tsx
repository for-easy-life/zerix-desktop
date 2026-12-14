/** Add/edit dialog of one remote MCP server; secret header values are write-only. */

import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Checkbox, IconCloseOutlineRegular, Modal } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { McpServersKey } from './locales.ts'
import { blankHeader, isSecretHeaderName, validateDraft } from './server-form.ts'
import type { DraftIssue, HeaderDraft, ServerDraft } from './server-form.ts'
import styles from './McpServersSection.module.css'

/** Props of {@link ServerDialog}. */
export interface ServerDialogProps {
  /** Seed of the form. */
  initial: ServerDraft
  /** The name is fixed: the dialog edits an existing server. */
  editing: boolean
  /** Names used by the other servers. */
  taken: ReadonlySet<string>
  /** Persist the draft. Resolves with a failure message, or undefined once saved. */
  onSave: (draft: ServerDraft) => Promise<string | undefined>
  onClose: () => void
  t: (key: McpServersKey, params?: Record<string, unknown>) => string
}

interface HeadersProps {
  headers: readonly HeaderDraft[]
  issues: readonly DraftIssue[]
  disabled: boolean
  onChange: (headers: readonly HeaderDraft[]) => void
  t: ServerDialogProps['t']
}

function Headers({ headers, issues, disabled, onChange, t }: HeadersProps): ReactNode {
  const groupId = useId()
  const update = (index: number, patch: Partial<HeaderDraft>): void => {
    onChange(headers.map((header, position) => position === index ? { ...header, ...patch } : header))
  }
  return (
    <fieldset className={styles['field']} aria-describedby={issues.length > 0 ? `${groupId}-error` : undefined}>
      <legend className={styles['fieldLabel']}>{t('headers')}</legend>
      <div className={styles['pairs']}>
        {headers.map((header, index) => {
          const hidden = header.stored && !header.replacing
          return (
            // Rows have no identity beyond their position; stored names are read-only, so a position is stable.
            <div className={styles['pair']} key={index}>
              <input
                className={styles['input']}
                aria-label={`${t('headerName')} ${String(index + 1)}`}
                value={header.name}
                readOnly={header.stored}
                disabled={disabled}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => {
                  const name = event.target.value
                  update(index, { name, secret: isSecretHeaderName(name) })
                }}
              />
              {hidden
                ? (
                  <span className={styles['saved']}>
                    <span>{t('headerSaved')}</span>
                    <Button variant="ghost" size="sm" disabled={disabled} onClick={() => { update(index, { replacing: true }) }}>
                      {t('headerReplace')}
                    </Button>
                  </span>
                )
                : (
                  <input
                    className={styles['input']}
                    type={header.secret ? 'password' : 'text'}
                    aria-label={`${t('headerValue')} ${String(index + 1)}`}
                    value={header.value}
                    disabled={disabled}
                    autoComplete="new-password"
                    spellCheck={false}
                    onChange={(event) => { update(index, { value: event.target.value }) }}
                  />
                )}
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                aria-label={t('headerRemove', { index: index + 1 })}
                onClick={() => { onChange(headers.filter((_header, position) => position !== index)) }}
              >
                <IconCloseOutlineRegular size={14} />
              </Button>
              <span className={styles['pairOptions']}>
                {header.stored && header.replacing
                  ? (
                    <Button variant="ghost" size="sm" disabled={disabled} onClick={() => { update(index, { replacing: false, value: '' }) }}>
                      {t('headerKeep')}
                    </Button>
                  )
                  : null}
                <Checkbox
                  checked={header.secret}
                  disabled={disabled || header.stored}
                  label={t('headerSecret')}
                  onChange={(secret) => { update(index, { secret }) }}
                />
              </span>
            </div>
          )
        })}
        <div>
          <Button variant="outline" size="sm" disabled={disabled} onClick={() => { onChange([...headers, blankHeader()]) }}>
            {t('headerAdd')}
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
 * @param props - the seed, taken names, the save callback and copy.
 * @returns the modal with the form.
 */
export function ServerDialog({ initial, editing, taken, onSave, onClose, t }: ServerDialogProps): ReactNode {
  const formId = useId()
  const [draft, setDraft] = useState<ServerDraft>(initial)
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

  const fieldError = (field: 'name' | 'url'): ReactNode => {
    const first = shown(field)[0]
    return first === undefined ? null : <p className={styles['error']} id={`${formId}-${field}-error`} role="alert">{t(`error.${first.error}`)}</p>
  }
  const describedBy = (field: 'name' | 'url'): string | undefined => shown(field).length > 0 ? `${formId}-${field}-error` : undefined

  return (
    <Modal
      open
      onClose={close}
      title={editing ? t('formTitleEdit', { name: initial.name }) : t('formTitleAdd')}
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
      <form id={formId} className={styles['dialogBody']} noValidate onSubmit={(event) => { event.preventDefault(); submit() }}>
        <div className={styles['field']}>
          <label className={styles['fieldLabel']} htmlFor={`${formId}-name`}>{t('name')}</label>
          <input
            id={`${formId}-name`}
            className={styles['input']}
            value={draft.name}
            disabled={saving || editing}
            autoComplete="off"
            spellCheck={false}
            maxLength={32}
            aria-invalid={shown('name').length > 0}
            aria-describedby={[`${formId}-name-hint`, describedBy('name')].filter(Boolean).join(' ')}
            data-modal-autofocus={editing ? undefined : true}
            onChange={(event) => { set({ name: event.target.value }) }}
          />
          <p className={styles['hint']} id={`${formId}-name-hint`}>{t('nameHint')}</p>
          {fieldError('name')}
        </div>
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
            data-modal-autofocus={editing ? true : undefined}
            onChange={(event) => { set({ url: event.target.value }) }}
          />
          {fieldError('url')}
        </div>
        <Headers headers={draft.headers} issues={shown('headers')} disabled={saving} onChange={(headers) => { set({ headers }) }} t={t} />
        <p className={styles['note']}>{t('secretNote')}</p>
        {failure === undefined ? null : <p className={styles['error']} role="alert">{failure}</p>}
      </form>
    </Modal>
  )
}
