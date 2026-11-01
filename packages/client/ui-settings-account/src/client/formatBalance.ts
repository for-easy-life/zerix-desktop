/** Platform Web currency formatting for account balances; source amounts retain decimal precision. */
import { Big } from 'big.js'
import type { AccountWallet } from '@deepseek-ai/dsh-deepseek-account/types'

// Rupiah has no minor unit in everyday use, so Zerix balances show whole rupiah.
const CURRENCIES = {
  CNY: { symbol: '¥', decimals: 2 },
  USD: { symbol: '$', decimals: 2 },
  IDR: { symbol: 'Rp', decimals: 0 },
} as const satisfies Record<AccountWallet['currency'], { symbol: string; decimals: number }>

/**
 * Format a wallet balance with its currency's symbol and precision.
 * @param wallet - validated Platform wallet.
 * @returns signed currency text with grouped digits.
 */
export function formatWallet(wallet: AccountWallet): string {
  const { symbol, decimals } = CURRENCIES[wallet.currency]
  return formatBalance(wallet.balance, symbol, decimals)
}

/**
 * Format a balance using Platform Web's display rules: amounts below the smallest shown unit read as
 * `<unit`, and positive amounts round down so a balance never looks larger than it is.
 * @param amount - validated decimal balance string.
 * @param symbol - currency symbol.
 * @param decimals - fraction digits shown; 2 for cents, 0 for whole units.
 * @returns signed currency text with grouped digits.
 */
export function formatBalance(amount: string, symbol: string, decimals = 2): string {
  const value = new Big(amount)
  const unit = new Big(10).pow(-decimals).toFixed(decimals)
  if (value.eq(0)) return `${symbol}${new Big(0).toFixed(decimals)}`
  if (value.lt(0)) return `-${symbol}${value.gt(`-${unit}`) ? unit : addCommas(value.abs().toFixed(decimals))}`
  if (value.lt(unit)) return `<${symbol}${unit}`
  return `${symbol}${addCommas(value.round(decimals, Big.roundDown).toFixed(decimals))}`
}

function addCommas(value: string): string {
  const [integer, fraction] = value.split('.')
  const grouped = Number(integer).toLocaleString('en-US')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}
