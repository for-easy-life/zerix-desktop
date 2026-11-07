/** General Settings control for keeping the computer awake while the desktop shell runs. */
import { useEffect, useState } from 'react'
import { Switch } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { DesktopKeepAwakeBridge } from '../types.ts'
import css from './KeepAwakeRow.module.css'

/** Desktop preference carrier supplied by the settings owner. */
export interface KeepAwakeRowInjected {
  bridge: DesktopKeepAwakeBridge
}

/**
 * Render the keep-awake toggle; the value returned by the carrier is the displayed state.
 * @param props - desktop carrier and localized copy.
 * @returns the General Settings row.
 */
export function KeepAwakeRow({ bridge, t }:
  PropsRuntime<'settings.general.item'> & PropsLocale<'settings'> & InjectFace<KeepAwakeRowInjected>) {
  const [enabled, setEnabled] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    bridge.enabled().then((value) => {
      if (live) setEnabled(value)
    }, () => {
      if (live) setFailed(true)
    }).finally(() => {
      if (live) setLoaded(true)
    })
    return () => { live = false }
  }, [bridge])
  return <div className={css.row}>
    <div className={css.text}>
      <div className={css.title}>{t('keepAwake.title')}</div>
      <div className={css.description}>{t('keepAwake.description')}</div>
      {enabled && <div role="note" className={css.warning}>{t('keepAwake.warning')}</div>}
      {failed && <div role="alert" className={css.error}>{t('keepAwake.error')}</div>}
    </div>
    <Switch checked={enabled} disabled={!loaded || busy} label={t('keepAwake.title')}
      onChange={(next) => {
        setFailed(false)
        setBusy(true)
        bridge.setEnabled(next).then(setEnabled, () => { setFailed(true) }).finally(() => { setBusy(false) })
      }} />
  </div>
}
