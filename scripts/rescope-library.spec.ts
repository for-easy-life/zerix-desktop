/** The derived mapping rewrites complete name tokens and preserves the rest. */

import { describe, expect, it } from 'vitest'
import { isRescopeExcluded, rewrite, rewriteLine, tokenPlan, type Rename } from './rescope-library.ts'

const RENAMES: readonly Rename[] = [
  { directory: 'packages/core/agent', upstream: '@deepseek-ai/dsh-agent', scoped: '@foreasylife/zerix-agent' },
  { directory: 'packages/core/agent-loop', upstream: '@deepseek-ai/dsh-agent-loop', scoped: '@foreasylife/zerix-agent-loop' },
  { directory: 'packages/subprocess/subprocess-local', upstream: '@deepseek-ai/dsh-subprocess-local', scoped: '@foreasylife/zerix-subprocess-local' },
]
const RETAINED = new Set(['@deepseek-ai/dsh-desktop'])
const plan = () => tokenPlan(RENAMES, RETAINED, false)

describe('rescope file selection', () => {
  it('freezes recorded corpora and the mapping itself', () => {
    expect(isRescopeExcluded('scripts/rescope-library.ts')).toBe(true)
    expect(isRescopeExcluded('scripts/rescope-library.spec.ts')).toBe(true)
    expect(isRescopeExcluded('snapshots/session/agent.log.jsonl')).toBe(true)
    expect(isRescopeExcluded('scripts/snapshots/payload.md')).toBe(true)
    expect(isRescopeExcluded('.agents/notes/implemented/old.md')).toBe(true)
    expect(isRescopeExcluded('README.i18n.yaml')).toBe(true)
    expect(isRescopeExcluded('pnpm-lock.yaml')).toBe(true)
    expect(isRescopeExcluded('scripts/dependency-catalog/package-lock.json')).toBe(true)
    expect(isRescopeExcluded('vendor/cordis/README.md')).toBe(true)
    expect(isRescopeExcluded('vendor/cordis/LICENSE')).toBe(true)
    expect(isRescopeExcluded('apps/desktop/cli/dsh.png')).toBe(true)
  })

  it.each([
    'packages/core/agent/package.json',
    'packages/core/agent/src/index.ts',
    'apps/cli/tests/profiles/headless/cordis.yml',
    'docs/architecture.md',
    'scripts/gen-tsconfig-paths.ts',
  ])('keeps %s subject to the rename', (file) => {
    expect(isRescopeExcluded(file)).toBe(false)
  })
})

describe('rewriteLine', () => {
  it('renames complete tokens and keeps subpaths and pins', () => {
    expect(rewriteLine("import { x } from '@deepseek-ai/dsh-agent'", plan()))
      .toBe("import { x } from '@foreasylife/zerix-agent'")
    expect(rewriteLine("import type { T } from '@deepseek-ai/dsh-agent-loop/types'", plan()))
      .toBe("import type { T } from '@foreasylife/zerix-agent-loop/types'")
    expect(rewriteLine("  '@deepseek-ai/dsh-subprocess-local@file:packages/subprocess/subprocess-local': true", plan()))
      .toBe("  '@foreasylife/zerix-subprocess-local@file:packages/subprocess/subprocess-local': true")
  })

  it('resolves prefix-name collisions by the longest complete token', () => {
    expect(rewriteLine("['@deepseek-ai/dsh-agent', '@deepseek-ai/dsh-agent-loop']", plan()))
      .toBe("['@foreasylife/zerix-agent', '@foreasylife/zerix-agent-loop']")
  })

  it('never matches the un-prefixed CLI package name', () => {
    expect(rewriteLine("entry.name === '@deepseek-ai/dsh'", plan()))
      .toBe("entry.name === '@deepseek-ai/dsh'")
  })

  it('preserves retained application names', () => {
    expect(rewriteLine('pnpm --filter @deepseek-ai/dsh-desktop run bundle', plan()))
      .toBe('pnpm --filter @deepseek-ai/dsh-desktop run bundle')
  })

  it('swaps the prefix on name patterns: bare prefix, glob, placeholder, template', () => {
    expect(rewriteLine("name.slice('@deepseek-ai/dsh-'.length)", plan()))
      .toBe("name.slice('@foreasylife/zerix-'.length)")
    expect(rewriteLine("ignore: ['node_modules/@deepseek-ai/dsh-*/**/*']", plan()))
      .toBe("ignore: ['node_modules/@foreasylife/zerix-*/**/*']")
    expect(rewriteLine('`Packages use @deepseek-ai/dsh-<name>`', plan()))
      .toBe('`Packages use @foreasylife/zerix-<name>`')
    expect(rewriteLine('`@deepseek-ai/dsh-${peer}`', plan()))
      .toBe('`@foreasylife/zerix-${peer}`')
  })

  it('swaps escaped-slash forms inside regex literals', () => {
    expect(rewriteLine('const NAME = /@deepseek-ai\\/dsh-agent$/', plan()))
      .toBe('const NAME = /@foreasylife\\/zerix-agent$/')
  })

  it('records a token that is no package and no name prefix', () => {
    const current = plan()
    expect(rewriteLine('`@deepseek-ai/dsh-alien`', current)).toBe('`@foreasylife/zerix-alien`')
    expect(current.unrecognized).toEqual(['@deepseek-ai/dsh-alien'])
  })

  it('rewrites forward only; a renamed token is untouched', () => {
    expect(rewriteLine("import { x } from '@foreasylife/zerix-agent'", plan()))
      .toBe("import { x } from '@foreasylife/zerix-agent'")
  })
})

describe('rewrite', () => {
  it('follows the rename inside every markdown fence', () => {
    const source = ['before', '```ts', "import 'x' from '@deepseek-ai/dsh-agent'", '```', 'after'].join('\n')
    const { text, lines } = rewrite(source, 'packages/core/agent/README.md', plan())
    expect(lines).toBe(1)
    expect(text).toContain("import 'x' from '@foreasylife/zerix-agent'")
    expect(text).toContain('before')
    expect(text).toContain('after')
  })

  it('rewrites prose only under docs/, where an old name teaches an unresolvable import', () => {
    const source = 'Use `@deepseek-ai/dsh-agent` for the agent interface.'
    expect(rewrite(source, 'docs/architecture.md', plan()).text)
      .toBe('Use `@foreasylife/zerix-agent` for the agent interface.')
    expect(rewrite(source, 'packages/core/agent/README.md', plan()).text).toBe(source)
  })
})
