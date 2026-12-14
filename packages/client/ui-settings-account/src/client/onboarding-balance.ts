/** Available onboarding credit: purchased and granted wallets, or an active plan. */
import { Big } from 'big.js'
import type { AccountSnapshot } from './AccountSection.tsx'

/**
 * Check purchased and granted credit without treating a pending query as zero.
 * @param balance - current account balance result.
 * @returns whether either wallet group has positive credit.
 */
export function hasOnboardingCredit(balance: NonNullable<AccountSnapshot['details']>['balance']): boolean {
  return balance?.status === 'ready' && [...balance.value, ...balance.bonusWallets].some(wallet => new Big(wallet.balance).gt(0))
}

/**
 * Check the plan without treating a pending query as missing.
 * @param subscription - current account subscription result.
 * @returns whether Platform reports an active plan.
 */
export function hasActiveSubscription(subscription: NonNullable<AccountSnapshot['details']>['subscription']): boolean {
  return subscription?.status === 'ready' && subscription.value?.status === 'active'
}

/**
 * Check whether the account can already run tasks, through an active plan or wallet credit.
 * @param details - current account query outcomes.
 * @returns whether an active plan or positive wallet credit already lets the account run tasks.
 */
export function isOnboardingFunded(details: AccountSnapshot['details']): boolean {
  return hasOnboardingCredit(details?.balance) || hasActiveSubscription(details?.subscription)
}

/**
 * Check whether the balance and subscription reads have both answered.
 * @param details - current account query outcomes.
 * @returns whether both reads answered, so missing credit is a fact rather than a pending read.
 */
export function isOnboardingFundingKnown(details: AccountSnapshot['details']): boolean {
  return details?.balance?.status === 'ready' && details.subscription?.status === 'ready'
}
