/** Official Zerix occupants: the profile-gated sidebar and hero brand slots and the home whale frame layer. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import { PixelWhale } from './home-whale/PixelWhale.tsx'
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import { indonesianDictionaries } from './locale-id.ts'
import { OfficialBrandMark, OfficialBrandName, OfficialHeroMark } from './Brand.tsx'

/** Desktop preload carrier for `zerix://prompt` text, pulled after a payload-free availability notification. */
interface DesktopDeeplinkBridge {
  take(): Promise<string | undefined>
  subscribe(listener: () => void): () => void
}

/** Required services: the UI slot registry, and `theme`, whose owner publishes the `useTheme` prop the whale reads. */
export const inject = ['slots', 'theme']

/**
 * Fill the sidebar brand slots as one declaration-aware registration set, replace
 * the conversation hero's fallback artwork with the same monogram, and frame the
 * blank home with the whale decoration.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
    name: 'conversation.hero.frame',
    id: 'pixel-whale',
  }, PixelWhale))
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
  // Zerix: deeplink prompt
  type Carrier = { dshDesktop?: { protocolVersion: number; deeplink?: DesktopDeeplinkBridge } }
  const carrier = (globalThis as typeof globalThis & Carrier).dshDesktop
  const deeplink = carrier?.protocolVersion === 1 ? carrier.deeplink : undefined
  if (deeplink !== undefined) {
    ctx.inject(['uiWorkspace'], (scope) => {
      // The prompt only fills the new session's composer; the user reviews it and sends it.
      const drain = async (): Promise<void> => {
        const text = await deeplink.take()
        if (text !== undefined) scope.uiWorkspace.startSession(undefined, { prompt: text, clearPreviousDraft: true })
      }
      const report = (error: unknown): void => { console.error('ui-brand-official: deeplink prompt failed', error) }
      scope.effect(() => deeplink.subscribe(() => { drain().catch(report) }), 'ui-brand-official: deeplink prompt notifications')
      drain().catch(report)
    })
  }
}
