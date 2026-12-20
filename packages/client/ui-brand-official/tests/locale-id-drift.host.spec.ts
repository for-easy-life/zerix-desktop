/**
 * Zerix-owned drift check for the Bahasa Indonesia language pack.
 *
 * Every namespace in `indonesianDictionaries` must have the same key set and
 * the same `{placeholder}` sets per key as the upstream English dictionary
 * registered for that namespace. Upstream releases add and delete English keys
 * without touching `locale-id.ts`; the `id` language falls back to English for
 * a missing key, so drift otherwise shows up only as English text in the UI.
 *
 * The English dictionary of each namespace is found by reading the
 * `locale.register(ns, { en, ... })` calls in the workspace package
 * sources, then importing the module that exports that dictionary.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const packagesRoot = resolve(here, '../../..')

type Dictionary = Readonly<Record<string, string>>

/** English dictionary of one registered namespace and where it was declared. */
interface EnglishSource {
  readonly file: string
  readonly dictionary: Dictionary
}

function isDictionary(value: unknown): value is Dictionary {
  return typeof value === 'object' && value !== null && Object.values(value).every(entry => typeof entry === 'string')
}

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory()
  } catch (error) {
    // A package without `src` (or a plain file such as AGENTS.md) has nothing to scan.
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT' || code === 'ENOTDIR') return false
    throw error
  }
}

/** Source files of every workspace package (excluding tests and declarations). */
function sourceFiles(): string[] {
  const files: string[] = []
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === 'lib' || name === 'tests') continue
      const full = resolve(dir, name)
      if (isDirectory(full)) walk(full)
      else if (/\.tsx?$/u.test(name) && !name.endsWith('.d.ts')) files.push(full)
    }
  }
  for (const group of readdirSync(packagesRoot)) {
    if (!isDirectory(resolve(packagesRoot, group))) continue
    for (const pkg of readdirSync(resolve(packagesRoot, group))) {
      const src = resolve(packagesRoot, group, pkg, 'src')
      if (isDirectory(src)) walk(src)
    }
  }
  return files.sort()
}

function stringOf(node: ts.Expression): string | undefined {
  return ts.isStringLiteralLike(node) ? node.text : undefined
}

/** `const name = <expr>` initializers declared anywhere in a source file (module or function scope). */
function moduleConstants(source: ts.SourceFile): Map<string, ts.Expression> {
  const constants = new Map<string, ts.Expression>()
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      constants.set(node.name.text, node.initializer)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return constants
}

/** Relative-import bindings: local name → module path and exported name. */
function relativeImports(source: ts.SourceFile): Map<string, { path: string; exported: string }> {
  const imports = new Map<string, { path: string; exported: string }>()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
    const specifier = statement.moduleSpecifier.text
    const bindings = statement.importClause?.namedBindings
    if (!specifier.startsWith('.') || bindings === undefined || !ts.isNamedImports(bindings)) continue
    for (const element of bindings.elements) {
      imports.set(element.name.text, {
        path: resolve(dirname(source.fileName), specifier),
        exported: (element.propertyName ?? element.name).text,
      })
    }
  }
  return imports
}

/** Object literal made only of string-valued properties, read without executing code. */
function literalDictionary(node: ts.Expression): Dictionary | undefined {
  if (!ts.isObjectLiteralExpression(node)) return undefined
  const dictionary: Record<string, string> = {}
  for (const property of node.properties) {
    if (!ts.isPropertyAssignment(property)) return undefined
    const value = stringOf(property.initializer)
    if (value === undefined || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) return undefined
    dictionary[property.name.text] = value
  }
  return dictionary
}

class Resolver {
  private readonly cache = new Map<string, Promise<unknown>>()

  private load(path: string): Promise<unknown> {
    const cached = this.cache.get(path)
    if (cached !== undefined) return cached
    const loaded: Promise<unknown> = import(/* @vite-ignore */ path)
    this.cache.set(path, loaded)
    return loaded
  }

  /** Value of an identifier: a local literal, or an export of a relatively imported module. */
  async identifier(name: string, source: ts.SourceFile): Promise<unknown> {
    const local = moduleConstants(source).get(name)
    if (local !== undefined) {
      const text = stringOf(local)
      if (text !== undefined) return text
      const dictionary = literalDictionary(local)
      if (dictionary !== undefined) return dictionary
      throw new Error(`${source.fileName}: cannot read local constant ${name}`)
    }
    const imported = relativeImports(source).get(name)
    if (imported === undefined) throw new Error(`${source.fileName}: ${name} is not a local or relative import`)
    const module = await this.load(imported.path)
    if (typeof module !== 'object' || module === null || !(imported.exported in module)) {
      throw new Error(`${imported.path} has no export ${imported.exported}`)
    }
    return module[imported.exported as keyof typeof module]
  }

  async string(node: ts.Expression, source: ts.SourceFile): Promise<string> {
    const literal = stringOf(node)
    if (literal !== undefined) return literal
    const value = ts.isIdentifier(node) ? await this.identifier(node.text, source) : undefined
    if (typeof value !== 'string') throw new Error(`${source.fileName}: cannot resolve namespace ${node.getText(source)}`)
    return value
  }

  /** English dictionary named by the second `register` argument, when it carries one. */
  async english(node: ts.Expression, source: ts.SourceFile): Promise<Dictionary | undefined> {
    let table = node
    if (ts.isIdentifier(table)) {
      const constant = moduleConstants(source).get(table.text)
      if (constant === undefined) return this.fromTable(await this.identifier(table.text, source))
      table = constant
    }
    if (!ts.isObjectLiteralExpression(table)) return undefined
    for (const property of table.properties) {
      if (ts.isShorthandPropertyAssignment(property) && property.name.text === 'en') {
        return this.asDictionary(await this.identifier('en', source), source)
      }
      if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && property.name.text === 'en') {
        const initializer = property.initializer
        return this.asDictionary(
          ts.isIdentifier(initializer) ? await this.identifier(initializer.text, source) : literalDictionary(initializer),
          source,
        )
      }
    }
    return undefined
  }

  private fromTable(table: unknown): Dictionary | undefined {
    if (typeof table !== 'object' || table === null || !('en' in table)) return undefined
    return isDictionary(table.en) ? table.en : undefined
  }

  private asDictionary(value: unknown, source: ts.SourceFile): Dictionary {
    if (!isDictionary(value)) throw new Error(`${source.fileName}: English dictionary is not a string map`)
    return value
  }
}

/** Namespace → English dictionary for every `locale.register(ns, {...})` call in the sources. */
async function collectEnglish(): Promise<Map<string, EnglishSource>> {
  const resolver = new Resolver()
  const found = new Map<string, EnglishSource>()
  for (const file of sourceFiles()) {
    const text = readFileSync(file, 'utf8')
    if (!/locale\.register\(/u.test(text)) continue
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true)
    const calls: ts.CallExpression[] = []
    const visit = (node: ts.Node): void => {
      if (
        ts.isCallExpression(node)
        && ts.isPropertyAccessExpression(node.expression)
        && node.expression.name.text === 'register'
        && /(^|\.)locale$/u.test(node.expression.expression.getText(source))
        && node.arguments.length === 2
      ) calls.push(node)
      ts.forEachChild(node, visit)
    }
    visit(source)
    for (const call of calls) {
      const [nsNode, tableNode] = call.arguments
      if (nsNode === undefined || tableNode === undefined) continue
      const dictionary = await resolver.english(tableNode, source)
      if (dictionary === undefined) continue
      const ns = await resolver.string(nsNode, source)
      if (found.has(ns)) throw new Error(`namespace ${ns} is registered twice (${file})`)
      found.set(ns, { file: file.slice(packagesRoot.length + 1), dictionary })
    }
  }
  return found
}

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/gu) ?? []).sort()
}

/**
 * The Indonesian pack is a Client-face module, which the Host-face program that
 * contains this spec cannot import statically; it is loaded at runtime instead.
 */
async function loadIndonesian(): Promise<Readonly<Record<string, Dictionary>>> {
  const module: unknown = await import(/* @vite-ignore */ resolve(here, '../src/client/locale-id.ts'))
  if (typeof module !== 'object' || module === null || !('indonesianDictionaries' in module)) {
    throw new Error('locale-id.ts does not export indonesianDictionaries')
  }
  const packs = module.indonesianDictionaries
  if (typeof packs !== 'object' || packs === null) throw new Error('indonesianDictionaries is not an object')
  const checked: Record<string, Dictionary> = {}
  for (const [ns, dictionary] of Object.entries(packs)) {
    if (!isDictionary(dictionary)) throw new Error(`indonesianDictionaries.${ns} is not a string map`)
    checked[ns] = dictionary
  }
  return checked
}

const english = await collectEnglish()
const indonesianDictionaries = await loadIndonesian()

describe('Bahasa Indonesia language pack drift', () => {
  it('finds the upstream English dictionary of every namespace it translates', () => {
    const orphans = Object.keys(indonesianDictionaries).filter(ns => !english.has(ns))
    expect(orphans, 'id namespaces without a registered English dictionary').toEqual([])
  })

  describe.each(Object.entries(indonesianDictionaries))('namespace %s', (ns, id) => {
    const upstream = english.get(ns)
    it('has exactly the upstream key set', () => {
      const keys = Object.keys(upstream?.dictionary ?? {})
      expect({
        // Shows the English text so a missing key can be translated from the report.
        missing: keys.filter(key => !(key in id)).sort().map(key => `${key} = ${upstream?.dictionary[key]}`),
        extra: Object.keys(id).filter(key => !keys.includes(key)).sort(),
      }).toEqual({ missing: [], extra: [] })
    })

    it('keeps the {placeholder} set of every key', () => {
      const mismatched: string[] = []
      for (const [key, value] of Object.entries(upstream?.dictionary ?? {})) {
        const translated = id[key]
        if (translated !== undefined && placeholders(value).join() !== placeholders(translated).join()) mismatched.push(key)
      }
      expect(mismatched.sort()).toEqual([])
    })
  })
})
