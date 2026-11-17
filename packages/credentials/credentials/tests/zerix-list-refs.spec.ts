import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it } from 'vitest'
import { MemoryCredentials } from './memory.ts'

// Zerix: base `listRefs` answers an empty list for providers that cannot enumerate.
describe('CredentialProvider.listRefs', () => {
  it('defaults to no references for providers that do not override it', async () => {
    const ctx = new Context()
    await ctx.plugin(MemoryCredentials, { DEEPSEEK_API_KEY: 'sk-seeded' })
    expect(await ctx.credentials.listRefs()).toEqual([])
  })
})
