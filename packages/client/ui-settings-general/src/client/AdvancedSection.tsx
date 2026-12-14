/** The Zerix Advanced section: one column for Zerix-only desktop settings, currently the keep-awake toggle. */
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { KeepAwakeRow, type KeepAwakeRowInjected } from './KeepAwakeRow.tsx'
import css from './AdvancedSection.module.css'
import { StartupRow } from './StartupRow.tsx'
import type { DesktopStartupBridge } from '../types.ts'

/** Full component props: section owner share, localized copy, and the injected desktop carrier. */
export type AdvancedSectionProps =
  PropsRuntime<'settings.section'> & PropsLocale<'settings'> & InjectFace<KeepAwakeRowInjected & { startup?: DesktopStartupBridge | undefined }>

/**
 * Render the Advanced section content column.
 * @param props - section slot props, localized copy, and the keep-awake desktop carrier.
 * @returns the section element tree.
 */
export function AdvancedSection({ bridge, startup, t }: AdvancedSectionProps) {
  return (
    <div className={css.section}>
      <KeepAwakeRow bridge={bridge} t={t} />
      {startup !== undefined && <StartupRow bridge={startup} t={t} />}
    </div>
  )
}
