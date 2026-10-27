import { describe, expect, it } from 'vitest'
import { desktopWindowTitle } from '../src/window-title.ts'

describe('desktop window title', () => {
  it('shows the Desktop product name when the document has no session title', () => {
    expect(desktopWindowTitle('DeepSeek Harness', 'Zerix Desktop')).toBe('Zerix Desktop')
  })

  it('keeps the session title, including its own separators, and replaces only the product part', () => {
    expect(desktopWindowTitle('Plan — draft — DeepSeek Harness', 'Zerix Desktop')).toBe('Plan — draft — Zerix Desktop')
  })
})
