/** Package terminal launch scripts that reuse the installed Electron runtime. */

import { chmodSync, copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Copy the platform launcher into the application's public command directory.
 * @param destination - Physical runtime/cli directory prepared for the application.
 * @param platform - Target Desktop operating system.
 */
export function prepareDesktopCli(destination: string, platform: 'darwin' | 'win32' | 'linux'): void {
  // Zerix: `zerix` plus the short `zrx` alias, both copies of one launcher.
  const source = join(import.meta.dirname, '..', 'cli', platform === 'win32' ? 'zerix.cmd' : 'zerix')
  const names = platform === 'win32' ? ['zerix.cmd', 'zrx.cmd'] : ['zerix', 'zrx']
  mkdirSync(join(destination, 'bin'), { recursive: true })
  for (const name of names) {
    const command = join(destination, 'bin', name)
    copyFileSync(source, command)
    if (platform !== 'win32') chmodSync(command, 0o755)
  }
}
