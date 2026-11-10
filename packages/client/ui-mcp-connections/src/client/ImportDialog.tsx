/** Import dialog: previews a pasted `mcpServers` document before appending its servers. */

import { useId, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import { parseImport } from './model.ts'
import type { NewServer } from './model.ts'
import type { McpKey } from './locales.ts'
import styles from './McpSection.module.css'

/** Props of {@link ImportDialog}. */
export interface ImportDialogProps {
  /** Names already configured; imports with these names are skipped. */
  existing: ReadonlySet<string>
  /** Append the servers. Resolves with a failure message, or undefined once saved. */
  onImport: (servers: readonly NewServer[]) => Promise<string | undefined>
  onClose: () => void
  t: (key: McpKey, params?: Record<string, unknown>) => string
}

/**
 * Render the import dialog. It mounts per use, so closing discards the pasted text.
 * @param props - existing names, the append callback and copy.
 * @returns the modal.
 */
export function ImportDialog({ existing, onImport, onClose, t }: ImportDialogProps): ReactNode {
  const id = useId()
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string | undefined>(undefined)
  const result = useMemo(() => text.trim() === '' ? undefined : parseImport(text, existing), [text, existing])
  const addable = result?.ok === true ? result.add : []
  const close = (): void => { if (!saving) onClose() }

  const confirm = (): void => {
    if (addable.length === 0 || saving) return
    setSaving(true)
    setFailure(undefined)
    void onImport(addable).then((message) => {
      if (message === undefined) onClose()
      else setFailure(message)
    }).finally(() => { setSaving(false) })
  }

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
          <Button variant="primary" disabled={saving || addable.length === 0} onClick={confirm}>
            {saving ? t('saving') : t('importConfirm', { count: addable.length })}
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
                {result.add.length > 0
                  ? (
                    <p className={styles['previewLine']}>
                      {t('importWillAdd', { count: result.add.length, names: result.add.map(server => server.name).join(', ') })}
                    </p>
                  )
                  : <p className={styles['previewLine']}>{t('importNothing')}</p>}
                {result.skipped.length > 0
                  ? <p className={styles['previewLine']}>{t('importSkipped', { names: result.skipped.join(', ') })}</p>
                  : null}
                {result.invalid.map(entry => (
                  <p className={styles['error']} key={entry.name}>
                    {t('importInvalid', { name: entry.name, reason: t(`importReason.${entry.reason}`) })}
                  </p>
                ))}
              </>
            )
            : <p className={styles['error']} role="alert">{t(`importError.${result.reason}`)}</p>}
        </div>
        {failure === undefined ? null : <p className={styles['error']} role="alert">{failure}</p>}
      </div>
    </Modal>
  )
}
