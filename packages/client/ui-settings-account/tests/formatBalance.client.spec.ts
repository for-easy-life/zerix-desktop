import { expect, it } from 'vitest'
import { formatBalance, formatWallet } from '../src/client/formatBalance.ts'

it.each([
  ['0.000000', '¥0.00'], ['12.34000000', '¥12.34'], ['1234.56999', '¥1,234.56'],
  ['0.00000001', '<¥0.01'], ['0.01', '¥0.01'], ['-0.000001', '-¥0.01'],
  ['-12.345', '-¥12.35'], ['-0.0000', '¥0.00'],
  // The Platform wire schema can carry exponent notation, which Big parses natively.
  ['0E-16', '¥0.00'], ['5.0000000000000000', '¥5.00'], ['5e0', '¥5.00'], ['1E-8', '<¥0.01'],
])('formats %s using Platform currency rules', (amount, expected) => {
  expect(formatBalance(amount, '¥')).toBe(expected)
})

it.each([
  ['0', 'Rp0'], ['0E-16', 'Rp0'], ['150000', 'Rp150,000'], ['1234567.99', 'Rp1,234,567'],
  ['0.5', '<Rp1'], ['-0.5', '-Rp1'], ['-2500', '-Rp2,500'],
])('formats rupiah %s in whole units', (balance, expected) => {
  expect(formatWallet({ currency: 'IDR', balance })).toBe(expected)
})

it('keeps each wallet currency on its own symbol', () => {
  expect([formatWallet({ currency: 'CNY', balance: '1.5' }), formatWallet({ currency: 'USD', balance: '1.5' })]).toEqual(['¥1.50', '$1.50'])
})
