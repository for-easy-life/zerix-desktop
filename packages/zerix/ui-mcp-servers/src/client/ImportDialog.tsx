/** Import dialog: previews a pasted `mcpServers` document before adding its remote servers. */

import { useCallback, useId, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { McpServersKey } from './locales.ts'
import { parseImport } from './server-form.ts'
import type { ImportEntry } from './server-form.ts'
import styles from './McpServersSection.module.css'

/** Props of {@link ImportDialog}. */
export interface ImportDialogProps {
  /** Names already configured; imports with these names are skipped. */
  existing: ReadonlySet<string>
  /** Add the servers. Resolves with a failure message, or undefined once saved. */
  onImport: (entries: readonly ImportEntry[]) => Promise<string | undefined>
  onClose: () => void
  t: (key: McpServersKey, params?: Record<string, unknown>) => string
}

function noteOf(entry: ImportEntry, t: ImportDialogProps['t']): string {
  switch (entry.status) {
    case 'add': return t('importAdd')
    case 'skipped': return t(`importSkipped.${entry.reason}`)
    case 'invalid': return t('importInvalid', { reason: t(`importReason.${entry.reason}`) })
    default: return entry satisfies never
  }
}

/**
 * Render the import dialog. It mounts per use, so closing discards the pasted text.
 * @param props - existing names, the import callback and copy.
 * @returns the modal.
 */
export function ImportDialog({ existing, onImport, onClose, t }: ImportDialogProps): ReactNode {
  const id = useId()
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string | undefined>(undefined)
  const result = useMemo(() => text.trim() === '' ? undefined : parseImport(text, existing), [text, existing])
  const entries = useMemo(() => result?.ok === true ? result.entries : [], [result])
  const addable = entries.filter(entry => entry.status === 'add').length
  const close = useCallback(() => { if (!saving) onClose() }, [saving, onClose])

  const confirm = useCallback(() => {
    if (addable === 0 || saving) return
    setSaving(true)
    setFailure(undefined)
    void onImport(entries).then((message) => {
      if (message === undefined) onClose()
      else setFailure(message)
    }).finally(() => { setSaving(false) })
  }, [addable, saving, entries, onImport, onClose])

  return (
    <Modal
      open
      onClose={close}
      title={t('importTitle')}
      closeLabel={t('close')}
      description={t('importIntro')}
      className={styles['dialog'] as string}
      footer={(
        <>
          <Button variant="outline" disabled={saving} onClick={close}>{t('cancel')}</Button>
          <Button variant="primary" disabled={saving || addable === 0} onClick={confirm}>
            {saving ? t('saving') : t('importConfirm', { count: addable })}
          </Button>
        </>
      )}
    >
      <div className={styles['dialogBody']}>
        <div className={styles['field']}>
          <label className={styles['fieldLabel']} htmlFor={`${id}-text`}>{t('importLabel')}</label>
          <textarea
            id={`${id}-text`}
            className={styles['input']}
            rows={10}
            value={text}
            placeholder={t('importPlaceholder')}
            disabled={saving}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={result?.ok === false}
            aria-describedby={`${id}-preview`}
            data-modal-autofocus
            onChange={(event) => { setText(event.target.value) }}
          />
        </div>
        <div className={styles['preview']} id={`${id}-preview`} aria-live="polite">
          {result === undefined ? null : result.ok
            ? (
              <>
                <p className={styles['previewTitle']}>{t('importPreview')}</p>
                {entries.map(entry => (
                  <p className={entry.status === 'invalid' ? styles['error'] : styles['previewLine']} key={entry.name}>
                    <strong>{entry.name}</strong>{` — ${noteOf(entry, t)}`}
                  </p>
                ))}
              </>
            )
            : <p className={styles['error']} role="alert">{t(`importError.${result.reason}`)}</p>}
        </div>
        <p className={styles['note']}>{t('secretNote')}</p>
        {failure === undefined ? null : <p className={styles['error']} role="alert">{failure}</p>}
      </div>
    </Modal>
  )
}
