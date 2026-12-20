/** Zerix settings control for opening the desktop shell when the user signs in to the computer. */
import { useCallback, useEffect, useState } from 'react'
import { Button, Switch } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { DesktopStartupBridge, DesktopStartupView } from '../types.ts'
import css from './KeepAwakeRow.module.css'

/** Props: the desktop carrier plus localized copy. */
export interface StartupRowProps extends PropsLocale<'settings'> {
  bridge: DesktopStartupBridge
}

const INITIAL: DesktopStartupView = { supported: true, enabled: false, blockedByUser: false }

/**
 * Render the open-at-login toggle; the state returned by the carrier is the displayed state.
 * @param props - desktop carrier and localized copy.
 * @returns the settings row.
 */
export function StartupRow({ bridge, t }: StartupRowProps) {
  const [state, setState] = useState(INITIAL)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    bridge.state().then((value) => {
      if (live) setState(value)
    }, () => {
      if (live) setFailed(true)
    }).finally(() => {
      if (live) setLoaded(true)
    })
    return () => { live = false }
  }, [bridge])
  const openSettings = useCallback(() => {
    bridge.openSettings().catch(() => { setFailed(true) })
  }, [bridge])
  const change = useCallback((next: boolean) => {
    setFailed(false)
    setBusy(true)
    bridge.setEnabled(next).then(setState, () => { setFailed(true) }).finally(() => { setBusy(false) })
  }, [bridge])
  return <div className={css.row}>
    <div className={css.text}>
      <div className={css.title}>{t('startup.title')}</div>
      <div className={css.description}>{t('startup.description')}</div>
      {state.blockedByUser && <>
        <div role="note" className={css.warning}>{t('startup.blocked')}</div>
        <Button size="sm" onClick={openSettings}>
          {t('startup.openSettings')}
        </Button>
      </>}
      {failed && <div role="alert" className={css.error}>{t('startup.error')}</div>}
    </div>
    <Switch checked={state.enabled} disabled={!loaded || busy || !state.supported || state.blockedByUser}
      label={t('startup.title')}
      onChange={change} />
  </div>
}
