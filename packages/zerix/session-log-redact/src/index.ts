/**
 * Zerix Session-log export redaction service (`ctx.sessionLogRedact`): learns
 * the secret values the credential store holds and hands the export a
 * redactor for them.
 * @module @deepseek-ai/dsh-session-log-redact
 */

import { Context, Service } from '@deepseek-ai/cordis'
import { collectSecretValues, createRedactor } from './redact.ts'

export { collectSecretValues, collectStringLeaves, createRedactor, MIN_SECRET_LENGTH, REDACTED } from './redact.ts'
export type { SecretSource } from './redact.ts'

/**
 * Service Provider for Session-log export redaction. Mount it beside
 * `session-log-export`; without it the export ships logs unredacted.
 */
export class SessionLogRedact extends Service {
  static inject = ['credentials']

  constructor(ctx: Context) {
    super(ctx, 'sessionLogRedact')
  }

  /**
   * Read the credential store once and build the redactor for one export. Called
   * per export so a credential changed since the last export is covered.
   * @returns a function that redacts complete log text; it never exposes the secret values.
   * @throws when the credential store cannot be read, so the export fails instead of shipping unredacted text.
   */
  async prepare(): Promise<(text: string) => string> {
    return createRedactor(await collectSecretValues(this.ctx.credentials))
  }
}

export default SessionLogRedact
