import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const projectRoot = new URL('../../', import.meta.url).pathname

test('Windows policy fixture has inert origins and no update credential', () => {
  const existing = join(projectRoot, 'apps/desktop/.env.windows')
  try {
    execFileSync(process.execPath, [join(projectRoot, '.github/scripts/configure-windows-internal-preview.mjs')], { cwd: projectRoot })
    const env = readFileSync(existing, 'utf8')
    assert.match(env, /DSH_DESKTOP_MANDATORY_UPDATE_TEST_ORIGIN=https:\/\/preview\.invalid/u)
    assert.match(env, /https:\/\/login\.invalid/u)
    assert.doesNotMatch(env, /COS_SECRET|APPLE_|CSC_/u)
  } finally {
    rmSync(existing, { force: true })
  }
})

test('artifact staging records exact source SHA and only selected installer', () => {
  const target = 'win-x64'
  const output = join(projectRoot, `apps/desktop/.desktop-build/targets/${target}/unsigned-artifacts`)
  const tmp = mkdtempSync(join(tmpdir(), 'desktop-ci-stage-'))
  const installer = join(output, 'test-unsigned.exe')
  try {
    mkdirSync(output, { recursive: true })
    writeFileSync(installer, 'installer fixture')
    const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: projectRoot, encoding: 'utf8' }).trim()
    execFileSync(process.execPath, [join(projectRoot, '.github/scripts/stage-desktop-artifact.mjs')], {
      cwd: projectRoot, env: { ...process.env, DESKTOP_TARGET: target, DESKTOP_EXTENSION: 'exe', SOURCE_SHA: sha,
        RUNNER_TEMP: tmp, GITHUB_RUN_ID: '123', GITHUB_RUN_ATTEMPT: '1' },
    })
    const stage = join(tmp, 'desktop-internal-artifact')
    assert.equal(JSON.parse(readFileSync(join(stage, 'provenance.json'), 'utf8')).sourceSha, sha)
    assert.match(readFileSync(join(stage, 'SHA256SUMS'), 'utf8'), /^[a-f0-9]{64}  test-unsigned\.exe\n$/u)
    assert.equal(readFileSync(join(stage, 'test-unsigned.exe'), 'utf8'), 'installer fixture')
  } finally {
    rmSync(installer, { force: true })
    rmSync(tmp, { recursive: true, force: true })
  }
})
