import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEEPLINK_MAX_PROMPT_LENGTH,
  DEEPLINK_MAX_URL_LENGTH,
  createDeeplinkInbox,
  findDeeplinkArgument,
  parseDeeplink,
} from '../src/deeplink.ts'

const prompt = (text: string): string => `zerix://prompt?text=${encodeURIComponent(text)}`

afterEach(() => { vi.restoreAllMocks() })

describe('parseDeeplink', () => {
  it('opens the window for zerix://open with or without a trailing slash', () => {
    expect(parseDeeplink('zerix://open')).toEqual({ kind: 'open' })
    expect(parseDeeplink('zerix://open/')).toEqual({ kind: 'open' })
  })

  it('decodes prompt text with spaces, Indonesian text, emoji, and newlines', () => {
    expect(parseDeeplink('zerix://prompt?text=hello%20world')).toEqual({ kind: 'prompt', text: 'hello world' })
    expect(parseDeeplink('zerix://prompt/?text=hi')).toEqual({ kind: 'prompt', text: 'hi' })
    const text = 'Tolong ringkas berkas ini 🚀\nBaris kedua\tdengan tab'
    expect(parseDeeplink(prompt(text))).toEqual({ kind: 'prompt', text })
  })

  it('treats + as a space like URLSearchParams', () => {
    expect(parseDeeplink('zerix://prompt?text=a+b%2Bc')).toEqual({ kind: 'prompt', text: 'a b+c' })
  })

  it('normalizes CRLF and CR to LF', () => {
    expect(parseDeeplink(prompt('a\r\nb\rc'))).toEqual({ kind: 'prompt', text: 'a\nb\nc' })
  })

  it('strips control and bidi override characters but keeps tab and newline', () => {
    const text = 'a\u0000b\u0007c\u001Bd\u007Fe\u0085f\u009Fg\u202Eh\u202Ai\u2066j\u2069k\tl\nm'
    expect(parseDeeplink(prompt(text))).toEqual({ kind: 'prompt', text: 'abcdefghijk\tl\nm' })
  })

  it('trims surrounding whitespace and degrades an empty prompt to open', () => {
    expect(parseDeeplink(prompt('  \n hi \n '))).toEqual({ kind: 'prompt', text: 'hi' })
    expect(parseDeeplink('zerix://prompt?text=')).toEqual({ kind: 'open' })
    expect(parseDeeplink(prompt(' \u202E\u0000 '))).toEqual({ kind: 'open' })
    expect(parseDeeplink('zerix://prompt')).toEqual({ kind: 'open' })
  })

  it('accepts exactly the maximum prompt length in code points and rejects one more without logging the text', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    // The final emoji is two UTF-16 units, so counting code units would reject this exact-limit prompt.
    const atLimit = `${'a'.repeat(DEEPLINK_MAX_PROMPT_LENGTH - 1)}😀`
    expect(parseDeeplink(prompt(atLimit))).toEqual({ kind: 'prompt', text: atLimit })
    expect(warn).not.toHaveBeenCalled()
    expect(parseDeeplink(prompt(`${atLimit}x`))).toEqual({ kind: 'open' })
    expect(warn).toHaveBeenCalledOnce()
    expect(String(warn.mock.calls[0]?.[0])).not.toContain('aaaa')
  })

  it('ignores URLs longer than the maximum length', () => {
    const url = `zerix://prompt?text=${'a'.repeat(DEEPLINK_MAX_URL_LENGTH)}`
    expect(parseDeeplink(url)).toBeUndefined()
  })

  it('ignores the dsh scheme', () => {
    expect(parseDeeplink('dsh://open')).toBeUndefined()
    expect(parseDeeplink('dsh://prompt?text=x')).toBeUndefined()
  })

  it('ignores unknown hosts, paths, userinfo, ports, other schemes, and unparseable input', () => {
    expect(parseDeeplink('zerix://evil')).toBeUndefined()
    expect(parseDeeplink('zerix://user@prompt?text=x')).toBeUndefined()
    expect(parseDeeplink('zerix://prompt:99?text=x')).toBeUndefined()
    expect(parseDeeplink('zerix://prompt/extra?text=x')).toBeUndefined()
    expect(parseDeeplink('https://prompt?text=x')).toBeUndefined()
    expect(parseDeeplink('not a url')).toBeUndefined()
  })
})

describe('findDeeplinkArgument', () => {
  it('picks the first zerix argument among other argv entries', () => {
    expect(findDeeplinkArgument(['app.exe', '--updated', 'ZERIX://open', 'zerix://prompt?text=x'])).toBe('ZERIX://open')
  })

  it('ignores arguments without the zerix scheme', () => {
    expect(findDeeplinkArgument(['app.exe', 'dsh://open', 'https://zerix.example'])).toBeUndefined()
    expect(findDeeplinkArgument([])).toBeUndefined()
  })
})

describe('createDeeplinkInbox', () => {
  it('holds only the latest prompt and clears it on take', () => {
    const inbox = createDeeplinkInbox()
    expect(inbox.take()).toBeUndefined()
    inbox.put('first')
    inbox.put('second')
    expect(inbox.take()).toBe('second')
    expect(inbox.take()).toBeUndefined()
  })
})
