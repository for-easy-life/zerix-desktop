// Stage only the verified installer and explicit source provenance for private Actions artifacts.
import { createHash } from 'node:crypto'
import { copyFileSync, createReadStream, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const { DESKTOP_TARGET: target, DESKTOP_EXTENSION: extension, SOURCE_SHA: sourceSha,
  RUNNER_TEMP: runnerTemp, GITHUB_RUN_ID: runId, GITHUB_RUN_ATTEMPT: attempt } = process.env
if (!['win-x64', 'mac-x64', 'mac-arm64'].includes(target)
  || extension !== (target === 'win-x64' ? 'exe' : 'dmg')
  || !/^[a-f0-9]{40}$/u.test(sourceSha ?? '')
  || !/^[1-9][0-9]*$/u.test(runId ?? '')
  || !/^[1-9][0-9]*$/u.test(attempt ?? '')
  || !runnerTemp) throw new Error('Invalid artifact provenance or target')
const actualSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
if (actualSha !== sourceSha) throw new Error('Checked-out source differs from requested commit')
const source = resolve(`apps/desktop/.desktop-build/targets/${target}/unsigned-artifacts`)
const installers = readdirSync(source).filter(name =>
  name.endsWith(`-unsigned.${extension}`) && !name.includes('/') && !name.includes('\\'))
if (installers.length !== 1) throw new Error(`Expected exactly one unsigned ${extension} in ${source}; found ${installers.length}`)
const filename = installers[0]
const input = join(source, filename)
if (!statSync(input).isFile()) throw new Error('Installer is not a regular file')
const output = resolve(runnerTemp, 'desktop-internal-artifact')
mkdirSync(output, { recursive: true })
copyFileSync(input, join(output, filename))
const digest = await new Promise((done, fail) => {
  const stream = createReadStream(join(output, filename))
  const hash = createHash('sha256')
  stream.on('data', chunk => hash.update(chunk))
  stream.on('error', fail)
  stream.on('end', () => done(hash.digest('hex')))
})
writeFileSync(join(output, 'SHA256SUMS'), `${digest}  ${filename}\n`)
writeFileSync(join(output, 'provenance.json'), JSON.stringify({
  sourceSha, target, file: filename, sha256: digest, runId, attempt,
  signing: 'unsigned/internal-only', distribution: 'not approved',
  // Windows uses inert .invalid policy/auth origins; macOS unsigned uses no policy endpoint.
  ...(target === 'win-x64' ? { policy: 'inert .invalid preview only' } : {}),
}, null, 2) + '\n')
console.log(`Staged ${target} installer from ${sourceSha}; SHA-256 ${digest}`)
