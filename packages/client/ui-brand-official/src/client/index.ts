/** Official Zerix occupants for the generic browser-brand slots. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import { indonesianDictionaries } from './locale-id.ts'
import { OfficialBrandMark, OfficialBrandName, OfficialHeroMark } from './Brand.tsx'

/** Required service: the UI slot registry. */
export const inject = ['slots']

/**
 * Fill the sidebar brand slots as one declaration-aware registration set, and
 * replace the conversation hero's fallback artwork with the same monogram.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  if (process.env.DSH_CLIENT_BUILD_PROFILE !== 'official') return
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, OfficialBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, OfficialBrandName)
    }))
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, OfficialHeroMark))
  // Dynamic injection keeps the exported `inject` at `['slots']`.
  ctx.inject(['locale'], (scope) => {
    scope.effect(
      () => scope.locale.addLanguage({ id: 'id', label: 'Bahasa Indonesia', fallback: 'en' }),
      'ui-brand-official: Bahasa Indonesia language',
    )
    for (const [ns, dict] of Object.entries(indonesianDictionaries)) {
      scope.effect(() => scope.locale.register(ns, 'id', dict), `ui-brand-official: Indonesian ${ns}`)
    }
  })
}
