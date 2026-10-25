import { en as commonEn } from '@foreasylife/zerix-client-locale/src/locales/en.ts'
import { id as commonId } from '@foreasylife/zerix-client-locale/src/locales/id.ts'
import { en, id, type TrajectoryTranslate } from '../src/client/locales.ts'

function translator(dictionary: Record<string, string>): TrajectoryTranslate {
  return (key, params = {}) => {
    const template = dictionary[key] ?? key
    return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
      const value = params[name]
      return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
        ? String(value)
        : ''
    })
  }
}

/** English trajectory translator for component and pure-layout tests. */
export const t = translator({ ...commonEn, ...en })

/** Indonesian trajectory translator for real-view fixtures. */
export const tId = translator({ ...commonId, ...id })
