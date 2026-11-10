/** Host reconciler: one mcp-client child per usable enabled server, kept in step with the live list. */
import { Context } from '@deepseek-ai/cordis'
import { updateVolatile } from '@deepseek-ai/cosmokit'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apply, Config, childConfigOf } from '../src/index.ts'
import type { Config as HubConfig, Server } from '../src/index.ts'

const mcp = vi.hoisted(() => ({
  started: [] as Record<string, unknown>[],
  stopped: [] as string[],
  fail: new Set<string>(),
}))

vi.mock('@deepseek-ai/dsh-mcp-client', () => ({
  name: 'mcp-client',
  Config: undefined,
  inject: [],
  apply(ctx: { effect(callback: () => () => void): void }, config: Record<string, unknown>): void {
    const serverName = config['serverName'] as string
    if (mcp.fail.has(serverName)) throw new Error(`boom ${serverName}`)
    mcp.started.push(config)
    ctx.effect(() => () => { mcp.stopped.push(serverName) })
  },
}))

afterEach(() => {
  mcp.started.length = 0
  mcp.stopped.length = 0
  mcp.fail.clear()
})

function stdio(name: string, extra: Partial<Server> = {}): Partial<Server> {
  return { name, command: 'npx', args: ['-y', name], ...extra }
}

async function mount(servers: Partial<Server>[]) {
  const ctx = new Context()
  const warnings: string[] = []
  ctx.logger.exporter({
    levels: { default: 3 },
    export: (message) => { if (message.type === 'warn') warnings.push(String(message.args[0])) },
  })
  let live!: HubConfig
  const fiber = ctx.plugin({
    name: 'ui-mcp-connections',
    Config,
    apply: (inner: Context, config: HubConfig) => { live = config; apply(inner, config) },
  }, { servers })
  await fiber.await()
  const publish = async (next: Partial<Server>[]): Promise<void> => {
    updateVolatile(live.servers, (Config({ servers: next }) as HubConfig).servers)
    ctx.emit('loader/volatile-update', [['servers']])
    await flush()
  }
  return { ctx: { dispose: () => fiber.dispose() }, warnings, publish }
}

const flush = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 10))

describe('childConfigOf', () => {
  it('builds stdio and http children and leaves other fields to mcp-client defaults', () => {
    const [stdioServer, httpServer] = (Config({
      servers: [
        { name: 'a', command: 'node', args: ['x'], cwd: '/w', env: { K: 'v' } },
        { name: 'b', transport: 'streamable-http', url: 'https://h/mcp', headers: { A: 'b' } },
      ],
    }) as HubConfig).servers.get() as Server[]
    expect(childConfigOf(stdioServer as Server)).toEqual({
      serverName: 'a', transport: 'stdio', command: 'node', args: ['x'], env: { K: 'v' }, cwd: '/w',
    })
    expect(childConfigOf(httpServer as Server)).toEqual({
      serverName: 'b', transport: 'streamable-http', url: 'https://h/mcp', headers: { A: 'b' },
    })
  })

  it('skips disabled servers and servers missing their transport field', () => {
    const [off, noCommand, noUrl] = (Config({
      servers: [
        { name: 'a', command: 'x', enabled: false },
        { name: 'b' },
        { name: 'c', transport: 'streamable-http', url: ' ' },
      ],
    }) as HubConfig).servers.get() as Server[]
    expect([off, noCommand, noUrl].map(server => childConfigOf(server as Server))).toEqual([undefined, undefined, undefined])
  })
})

describe('reconcile', () => {
  it('forks one child per usable enabled server on apply', async () => {
    const { ctx } = await mount([stdio('a'), stdio('b', { enabled: false }), { name: 'c' }])
    await flush()
    expect(mcp.started.map(config => config['serverName'])).toEqual(['a'])
    await ctx.dispose()
  })

  it('forks an added server and leaves running ones alone', async () => {
    const { ctx, publish } = await mount([stdio('a')])
    await flush()
    await publish([stdio('a'), stdio('b')])
    await flush()
    expect(mcp.started.map(config => config['serverName'])).toEqual(['a', 'b'])
    expect(mcp.stopped).toEqual([])
    await ctx.dispose()
  })

  it('replaces a child whose configuration changed', async () => {
    const { ctx, publish } = await mount([stdio('a')])
    await flush()
    await publish([stdio('a', { args: ['other'] })])
    await flush()
    expect(mcp.stopped).toEqual(['a'])
    expect(mcp.started.map(config => config['args'])).toEqual([['-y', 'a'], ['other']])
    await ctx.dispose()
  })

  it('disposes a disabled server and restarts it when re-enabled', async () => {
    const { ctx, publish } = await mount([stdio('a')])
    await flush()
    await publish([stdio('a', { enabled: false })])
    await flush()
    expect(mcp.stopped).toEqual(['a'])
    await publish([stdio('a')])
    await flush()
    expect(mcp.started).toHaveLength(2)
    await ctx.dispose()
  })

  it('disposes a removed server', async () => {
    const { ctx, publish } = await mount([stdio('a'), stdio('b')])
    await flush()
    await publish([stdio('b')])
    await flush()
    expect(mcp.stopped).toEqual(['a'])
    await ctx.dispose()
  })

  it('keeps the first of duplicate names and warns without logging values', async () => {
    const { ctx, warnings } = await mount([
      stdio('a', { env: { TOKEN: 'secret-one' } }),
      stdio('a', { env: { TOKEN: 'secret-two' } }),
    ])
    await flush()
    expect(mcp.started).toHaveLength(1)
    expect((mcp.started[0]?.['env'] as Record<string, string>)['TOKEN']).toBe('secret-one')
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('"a"')
    expect(warnings.join('\n')).not.toContain('secret')
    await ctx.dispose()
  })

  it('contains a failing child and still starts the others', async () => {
    mcp.fail.add('bad')
    const { ctx, warnings } = await mount([stdio('bad'), stdio('good')])
    await flush()
    expect(mcp.started.map(config => config['serverName'])).toEqual(['good'])
    expect(warnings.some(message => message.includes('"bad"'))).toBe(true)
    await ctx.dispose()
  })

  it('disposes every child with the plugin', async () => {
    const { ctx } = await mount([stdio('a'), stdio('b')])
    await flush()
    await ctx.dispose()
    expect(mcp.stopped.sort()).toEqual(['a', 'b'])
  })
})
