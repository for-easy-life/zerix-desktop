import { Context } from '@deepseek-ai/cordis'
import Sandbox from '@foreasylife/zerix-sandbox-local'
import SandboxPolicy from '@foreasylife/zerix-sandbox-policy'
import SessionProjections from '@foreasylife/zerix-session-projection'
import { onTestFinished } from 'vitest'
import type { SandboxMode } from '@foreasylife/zerix-sandbox'

/** Mount the Python runtime's policy and confinement providers with owned teardown. */
export async function createRuntimeContext(policy: { mode?: SandboxMode; workspaceRoot?: string } = {}): Promise<Context> {
  const ctx = new Context()
  onTestFinished(async () => { await ctx.fiber.dispose() })
  await ctx.plugin(Sandbox, {})
  await ctx.plugin(SessionProjections)
  await ctx.plugin(SandboxPolicy, { mode: 'danger-full-access', ...policy })
  return ctx
}
