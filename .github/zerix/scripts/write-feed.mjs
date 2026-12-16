// Rewrite the electron-builder channel feed of the staged Windows installer so it points at the GitHub Release asset.
// Fails when the feed is missing, carries another version, or its sha512 does not match the staged installer.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const env = process.env
const channel = env.UPDATE_CHANNEL
if (!['stable', 'develop', 'nightly'].includes(channel ?? '')) throw new Error('UPDATE_CHANNEL missing/invalid')
if (!/^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?$/u.test(env.APP_VERSION ?? '')) throw new Error('APP_VERSION missing/invalid')
if (!/^zerix-(v|nightly-)[0-9A-Za-z.-]+$/u.test(env.TAG ?? '')) throw new Error('TAG missing/invalid')
if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/u.test(env.GITHUB_REPOSITORY ?? '')) throw new Error('GITHUB_REPOSITORY missing')

const stage = resolve(env.RUNNER_TEMP, 'zerix-stage')
const installer = 'Zerix-Setup-x64.exe'
const feedName = `${channel}.yml`

const found = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (name === feedName) found.push(path)
  }
}
walk(resolve('apps/desktop/.desktop-build/targets/win-x64'))
if (found.length !== 1) throw new Error(`Expected exactly one ${feedName} from electron-builder; found ${found.length}. Source must emit a feed for unsigned Windows builds (ADR 0001).`)

const sha512 = createHash('sha512').update(readFileSync(join(stage, installer))).digest('base64')
const url = `${env.GITHUB_SERVER_URL ?? 'https://github.com'}/${env.GITHUB_REPOSITORY}/releases/download/${env.TAG}/${installer}`

const lines = readFileSync(found[0], 'utf8').split(/\r?\n/u)
let version
let hashes = 0
const out = lines.map((line) => {
  const v = /^version:\s*['"]?([^'"\s]+)['"]?\s*$/u.exec(line)
  if (v) version = v[1]
  const h = /^(\s*(?:-\s+)?)sha512:\s*['"]?([A-Za-z0-9+/=]+)['"]?\s*$/u.exec(line)
  if (h) {
    hashes += 1
    if (h[2] !== sha512) throw new Error(`${feedName}: sha512 does not match staged ${installer}`)
  }
  return line
    .replace(/^(\s*-\s+url:\s*).*$/u, `$1${url}`)
    .replace(/^(path:\s*).*$/u, `$1${url}`)
})
if (version !== env.APP_VERSION) throw new Error(`${feedName}: version ${version} != ${env.APP_VERSION}`)
if (hashes === 0) throw new Error(`${feedName}: no sha512 entry`)
if (!out.some(l => l.includes(url))) throw new Error(`${feedName}: no url entry rewritten`)

writeFileSync(join(stage, `feed-win-x64-${channel}.yml`), out.join('\n'))
console.log(`Feed ${feedName} -> ${url} (version ${version})`)
