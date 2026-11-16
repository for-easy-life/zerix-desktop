/**
 * MCP Servers settings section: the live server list with a connect switch
 * and a Reconnect button per row. Header and environment values never reach
 * this component; rows carry only name, transport, target, and status.
 */

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Switch } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import type { McpActionOutcome, McpServersController } from './controller.ts'
import type { McpServersKey } from './locales.ts'
import type { ServerRow } from './model.ts'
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
  if (kind === 'waiting-credentials') return `${base} ${styles['badgeWaiting'] as string}`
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
    </div>
  )
}
