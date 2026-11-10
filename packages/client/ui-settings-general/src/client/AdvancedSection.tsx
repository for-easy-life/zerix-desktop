/** The Zerix Advanced section: one column for Zerix-only desktop settings, currently the keep-awake toggle. */
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { KeepAwakeRow, type KeepAwakeRowInjected } from './KeepAwakeRow.tsx'
import css from './AdvancedSection.module.css'

/** Full component props: section owner share, localized copy, and the injected desktop carrier. */
export type AdvancedSectionProps =
  PropsRuntime<'settings.section'> & PropsLocale<'settings'> & InjectFace<KeepAwakeRowInjected>

/**
 * Render the Advanced section content column.
 * @param props - section slot props, localized copy, and the keep-awake desktop carrier.
 * @returns the section element tree.
 */
export function AdvancedSection({ bridge, t }: AdvancedSectionProps) {
  return (
    <div className={css.section}>
      <KeepAwakeRow bridge={bridge} t={t} />
    </div>
  )
}
