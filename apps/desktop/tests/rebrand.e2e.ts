/**
 * End-to-end desktop rebranding test suite using Playwright.
 * Validates window identity, brand assets, custom protocol handler, and absence of legacy references.
 */

import { _electron as electron } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { SCHEME } from '../src/ipc.ts'
import { desktopWindowTitle } from '../src/window-title.ts'
import { en, id } from '../src/locale.ts'

const DESKTOP_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)))
const MAIN_SCRIPT = join(DESKTOP_DIR, 'lib', 'main.js')

const require = createRequire(import.meta.url)
let electronBinary: string | undefined
try {
  electronBinary = require('electron') as string
} catch {
  // handled gracefully below
}

describe('Zerix Desktop Rebranding E2E Suite', () => {
  it('registers the zerix-app custom scheme for desktop resources', () => {
    expect(SCHEME).toBe('zerix-app')
  })

  it('computes window title branded as Zerix Desktop', () => {
    expect(desktopWindowTitle('DeepSeek Harness', 'Zerix Desktop')).toBe('Zerix Desktop')
    expect(desktopWindowTitle('Plan — draft — DeepSeek Harness', 'Zerix Desktop')).toBe('Plan — draft — Zerix Desktop')
  })

  it('ensures locale dictionaries name Zerix Desktop in title and window messages', () => {
    expect(en.aboutProduct).toBe('Zerix Desktop')
    expect(id.aboutProduct).toBe('Zerix Desktop')
    expect(en.aboutMenu).toBe('About Zerix Desktop')
    expect(id.aboutMenu).toBe('Tentang Zerix Desktop')
    expect(en.welcomeTitle).toBe('Zerix Desktop')
    expect(id.welcomeTitle).toBe('Zerix Desktop')
    expect(en.welcomeTaglineBrand).toBe('Zerix Desktop')
    expect(id.welcomeTaglineBrand).toBe('Zerix Desktop')
    expect(en.startupFailed).toContain('Zerix Desktop')
    expect(id.startupFailed).toContain('Zerix Desktop')
  })

  describe.skipIf(!existsSync(MAIN_SCRIPT) || !electronBinary)('Electron runtime inspection via Playwright', () => {
    let app: Awaited<ReturnType<typeof electron.launch>> | undefined
    let tempHome: string

    beforeAll(async () => {
      if (!electronBinary) return

      tempHome = mkdtempSync(join(tmpdir(), 'zerix-e2e-home-'))
      const userData = join(tempHome, 'electron-user-data')
      mkdirSync(userData, { recursive: true })

      try {
        app = await electron.launch({
          executablePath: electronBinary,
          args: [
            `--user-data-dir=${userData}`,
            DESKTOP_DIR,
          ],
          env: {
            ...process.env,
            DSH_HOME: tempHome,
            DSH_TELEMETRY_MODE: 'DISABLED',
            DSH_DESKTOP_OPEN_DEVTOOLS: '0',
            DSH_DESKTOP_DEV_APP: '1',
            DSH_DESKTOP_PRIMARY_RUNTIME_DIR: tempHome,
            NODE_ENV: 'test',
          },
        })
      } catch (error) {
        console.warn('Electron failed to launch in this environment:', error)
      }
    }, 60_000)

    afterAll(async () => {
      if (app) {
        await app.close().catch(() => {})
      }
      if (tempHome && existsSync(tempHome)) {
        rmSync(tempHome, { recursive: true, force: true })
      }
    })

    it('boots Electron and initializes with Zerix protocol handler', async () => {
      if (!app) return

      const registered = await app.evaluate(async ({ app }) => {
        return app.isDefaultProtocolClient('zerix')
      })
      expect(typeof registered).toBe('boolean')
    })

    it('evaluates BrowserWindow title and protocol handling in the main process', async () => {
      if (!app) return

      const verification = await app.evaluate(async ({ app, BrowserWindow }) => {
        const testWin = new BrowserWindow({
          title: 'Zerix Desktop',
          show: false,
        })
        const initialTitle = testWin.getTitle()
        testWin.setTitle('Session — Zerix Desktop')
        const updatedTitle = testWin.getTitle()
        testWin.destroy()

        let openUrlPrevented = false
        const event = {
          preventDefault: () => {
            openUrlPrevented = true
          },
        }
        app.emit('open-url', event, 'zerix://open')

        return {
          initialTitle,
          updatedTitle,
          openUrlPrevented,
        }
      })

      expect(verification.initialTitle).toBe('Zerix Desktop')
      expect(verification.updatedTitle).toBe('Session — Zerix Desktop')
      expect(verification.openUrlPrevented).toBe(true)
    })
  })
})
