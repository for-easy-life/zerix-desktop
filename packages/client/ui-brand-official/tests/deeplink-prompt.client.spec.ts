import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { apply, inject } from '../src/client/index.ts'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

const flush = async (): Promise<void> => { for (let i = 0; i < 5; i++) await Promise.resolve() }

function carrier(pending: (string | undefined)[]) {
  const listeners = new Set<() => void>()
  const take = vi.fn(() => Promise.resolve(pending.shift()))
  const subscribe = vi.fn((listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  })
  return { take, subscribe, listeners, bridge: { protocolVersion: 1, deeplink: { take, subscribe } } }
}

async function mount(uiWorkspace = { startSession: vi.fn() }) {
  vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'official')
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  // The plugin injects `theme` for the whale frame layer, so the fiber does not start without it.
  ctx.provide('theme', {} as never)
  ctx.provide('uiWorkspace', uiWorkspace as never)
  const fiber = ctx.plugin({ inject: [...inject], apply })
  await fiber.await()
  await flush()
  return { fiber, uiWorkspace }
}

describe('official deeplink prompt', () => {
  it('starts exactly one session with the pending prompt and never submits it', async () => {
    const { bridge, take } = carrier(['Tolong ringkas'])
    vi.stubGlobal('dshDesktop', bridge)
    const { uiWorkspace } = await mount()
    expect(take).toHaveBeenCalledOnce()
    expect(uiWorkspace.startSession).toHaveBeenCalledOnce()
    expect(uiWorkspace.startSession).toHaveBeenCalledWith(undefined, { prompt: 'Tolong ringkas', clearPreviousDraft: true })
  })

  it('starts nothing when no prompt is pending', async () => {
    const { bridge } = carrier([])
    vi.stubGlobal('dshDesktop', bridge)
    const { uiWorkspace } = await mount()
    expect(uiWorkspace.startSession).not.toHaveBeenCalled()
  })

  it('drains again on every notification and stops after the scope is disposed', async () => {
    const { bridge, take, listeners } = carrier([undefined, 'second', 'third'])
    vi.stubGlobal('dshDesktop', bridge)
    const { fiber, uiWorkspace } = await mount()
    expect(uiWorkspace.startSession).not.toHaveBeenCalled()

    for (const listener of listeners) listener()
    await flush()
    expect(take).toHaveBeenCalledTimes(2)
    expect(uiWorkspace.startSession).toHaveBeenCalledOnce()
    expect(uiWorkspace.startSession).toHaveBeenLastCalledWith(undefined, { prompt: 'second', clearPreviousDraft: true })

    await fiber.dispose()
    expect(listeners.size).toBe(0)
  })

  it('reports a failed take without starting a session', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.stubGlobal('dshDesktop', { protocolVersion: 1, deeplink: { take: () => Promise.reject(new Error('gone')), subscribe: () => () => undefined } })
    const { uiWorkspace } = await mount()
    expect(uiWorkspace.startSession).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledOnce()
    error.mockRestore()
  })

  it('registers nothing without the Desktop carrier or with another protocol version', async () => {
    const { bridge, subscribe, take } = carrier(['x'])
    vi.stubGlobal('dshDesktop', undefined)
    const absent = await mount()
    expect(absent.uiWorkspace.startSession).not.toHaveBeenCalled()

    vi.stubGlobal('dshDesktop', { ...bridge, protocolVersion: 2 })
    const other = await mount()
    vi.stubGlobal('dshDesktop', { protocolVersion: 1 })
    const noDeeplink = await mount()
    expect(other.uiWorkspace.startSession).not.toHaveBeenCalled()
    expect(noDeeplink.uiWorkspace.startSession).not.toHaveBeenCalled()
    expect(take).not.toHaveBeenCalled()
    expect(subscribe).not.toHaveBeenCalled()
  })
})
