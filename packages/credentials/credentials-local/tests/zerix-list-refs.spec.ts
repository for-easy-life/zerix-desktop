import { Context } from '@deepseek-ai/cordis'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { LocalCredentialProvider } from '../src/index.ts'

const cleanups: Array<() => Promise<void>> = []

afterEach(async () => {
  while (cleanups.length > 0) await cleanups.pop()!()
})

// Zerix: `listRefs` enumerates stored reference names for session-log export redaction.
describe('LocalCredentialProvider.listRefs', () => {
  it('lists the stored reference names and never their values', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'dsh-credentials-list-refs-'))
    cleanups.push(() => rm(dir, { recursive: true, force: true }))
    const path = join(dir, '.credentials.yaml')
    await writeFile(path, 'version: 1\nrefs:\n  FAKE_REF_ONE: fake-value-one-123\n  FAKE_REF_TWO: fake-value-two-456\n', { mode: 0o600 })
    const ctx = new Context()
    const fiber = ctx.plugin(LocalCredentialProvider, { path, dshHome: dir, watch: false, debounceMs: 0 })
    cleanups.push(async () => { await fiber.dispose() })
    await fiber
    const refs = await ctx.credentials.listRefs()
    expect([...refs].sort()).toEqual(['FAKE_REF_ONE', 'FAKE_REF_TWO'])
    expect(JSON.stringify(refs)).not.toContain('fake-value')
  })
})
