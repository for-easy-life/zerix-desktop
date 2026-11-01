// @vitest-environment jsdom
/** Duration-based plan surfaces: the account card plan row, onboarding funding, and the quota notice. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { GlobalStandardProps } from '@deepseek-ai/dsh-client-ui-slots'
import type { QuotaNoticeOwnerProps } from '@deepseek-ai/dsh-client-ui-chat/client'
import type { AccountDetails, AccountSubscription, AccountView } from '@deepseek-ai/dsh-deepseek-account/types'
import type { ThemeSnapshot } from '@deepseek-ai/dsh-client-ui-theme/client'
import { AccountSection, type AccountSectionInjected, type AccountSnapshot } from '../src/client/AccountSection.tsx'
import { AccountQuotaNotice } from '../src/client/AccountQuotaNotice.tsx'
import { hasActiveSubscription, isOnboardingFunded, isOnboardingFundingKnown } from '../src/client/onboarding-balance.ts'
import { createPlatformPages } from '../src/client/platform-pages.ts'
import type {} from '../src/client/index.ts'
import { en, zh, type AccountKey } from '../src/client/locales.ts'
import css from '../src/client/AccountSection.module.css'

afterEach(() => { cleanup() })

const links: AccountView['links'] = { usageUrl: 'http://localhost:8081/usage', topUpUrl: 'http://localhost:8081/top_up' }
const theme: ThemeSnapshot = {
  preference: 'light', fontSizes: { text: 14, code: 11, terminal: 13 }, fontFamilies: { text: '', code: '', terminal: '' },
  active: { id: 'light', colorScheme: 'light', tokens: {} }, themes: [], revision: 0,
}
const weekly: AccountSubscription = { planName: 'Weekly', status: 'active', expiresAt: Date.UTC(2026, 10, 4, 4) }
const lapsed: AccountSubscription = { planName: 'Daily', status: 'expired', expiresAt: Date.UTC(2026, 9, 1, 4) }
const emptyWallets = { status: 'ready', value: [{ currency: 'CNY', balance: '0' }], bonusWallets: [] } as const
const fundedWallets = { status: 'ready', value: [{ currency: 'CNY', balance: '12.00' }], bonusWallets: [] } as const

/** @param copy - active dictionary. @param expiresAt - plan end. @returns the date the card renders. */
function dateOf(copy: typeof en | typeof zh, expiresAt: number): string {
  return new Intl.DateTimeFormat(copy.dateLocale, { dateStyle: 'medium' }).format(expiresAt)
}

function mountSection(details: Partial<AccountDetails> | undefined, copy: typeof en | typeof zh = en) {
  const pages = createPlatformPages()
  const open = vi.spyOn(pages, 'open')
  const snapshot: AccountSnapshot = { view: { status: 'credential-stored', attempt: null, links }, details, avatar: undefined, failed: false }
  const operations: AccountSectionInjected = {
    openPlatformPage: pages.open,
    hooks: {
      account: { getSnapshot: () => snapshot, subscribe: () => () => {} },
      theme: { getSnapshot: () => theme, subscribe: () => () => {} },
    },
    hasRunningAccountTasks: vi.fn(async () => false), contactUs: vi.fn(), showLogin: vi.fn(), setOnboarding: vi.fn(),
    bonusNoticeShown: vi.fn(), bonusNoticeDismissed: vi.fn(), refreshAccount: vi.fn(async () => {}), avatarFailed: vi.fn(),
    start: vi.fn(async () => {}), cancel: vi.fn(async () => {}), signOut: vi.fn(async () => {}),
  }
  render(<AccountSection {...({} as GlobalStandardProps)} {...operations}
    useAccount={selector => selector(snapshot)} useTheme={selector => selector(theme)}
    close={() => {}} t={key => copy[key as AccountKey]} />)
  return { open }
}

it.each([en, zh])('shows an active plan with its end date above the credit rows', async (copy) => {
  const { open } = mountSection({ subscription: { status: 'ready', value: weekly }, balance: fundedWallets }, copy)
  expect(screen.getByText(copy.plan)).toBeTruthy()
  expect(screen.getByText('Weekly')).toBeTruthy()
  expect(screen.getByText(copy.planActive.replace('{date}', dateOf(copy, weekly.expiresAt))).className).toContain(css.secondary)
  expect(screen.getByText(copy.balance).parentElement!.textContent).toBe(`${copy.balance}¥12.00`)
  // One combined Platform page sells plans and credits.
  const subscribe = screen.getByRole('link', { name: copy.subscribe })
  expect(subscribe.getAttribute('href')).toBe(links.topUpUrl)
  await act(async () => { fireEvent.click(subscribe) })
  expect(open).toHaveBeenCalledWith('top-up', expect.any(Function))
})

it('marks an expired plan with the date it ended', () => {
  mountSection({ subscription: { status: 'ready', value: lapsed }, balance: emptyWallets })
  expect(screen.getByText('Daily')).toBeTruthy()
  expect(screen.getByText(en.planExpired.replace('{date}', dateOf(en, lapsed.expiresAt))).className).toContain(css.expired)
})

it('distinguishes no plan, a pending read, and a failed read', () => {
  mountSection({ subscription: { status: 'ready', value: null }, balance: emptyWallets })
  expect(screen.getByText(en.planNone)).toBeTruthy()
  cleanup()
  mountSection({ balance: emptyWallets })
  expect(screen.getByText(en.plan).parentElement!.textContent).toBe(`${en.plan}${en.loading}`)
  cleanup()
  mountSection({ subscription: { status: 'failed' }, balance: emptyWallets })
  expect(screen.queryByText(en.planNone)).toBeNull()
  const unavailable = screen.getByText(en.plan).parentElement!.querySelector('a')!
  expect(unavailable.textContent).toBe(en.balanceUnavailable)
  expect(unavailable.getAttribute('href')).toBe(links.usageUrl)
})

it('funds onboarding from an active plan or credit and waits for both reads', () => {
  const active = { status: 'ready', value: weekly } as const
  const none = { status: 'ready', value: null } as const
  expect(hasActiveSubscription(active)).toBe(true)
  expect(hasActiveSubscription({ status: 'ready', value: lapsed })).toBe(false)
  expect(hasActiveSubscription(undefined)).toBe(false)
  expect(isOnboardingFunded({ subscription: active, balance: emptyWallets })).toBe(true)
  expect(isOnboardingFunded({ subscription: none, balance: fundedWallets })).toBe(true)
  expect(isOnboardingFunded({ subscription: { status: 'ready', value: lapsed }, balance: emptyWallets })).toBe(false)
  expect(isOnboardingFundingKnown({ subscription: none, balance: emptyWallets })).toBe(true)
  expect(isOnboardingFundingKnown({ balance: emptyWallets })).toBe(false)
  expect(isOnboardingFundingKnown({ subscription: { status: 'failed' }, balance: emptyWallets })).toBe(false)
})

it.each([en, zh])('asks for a plan or credits and opens the combined page from the account quota notice', async (copy) => {
  const pages = createPlatformPages()
  const open = vi.spyOn(pages, 'open')
  const account: AccountSnapshot = { view: { status: 'credential-stored', attempt: null, links }, details: undefined, avatar: undefined, failed: false }
  const owner: QuotaNoticeOwnerProps = { code: 'ACCOUNT_QUOTA', message: 'No active plan', dismiss: vi.fn(), keepOpen: vi.fn(() => () => {}) }
  render(<AccountQuotaNotice {...({} as GlobalStandardProps)} {...owner} matched={owner}
    openPlatformPage={pages.open} useAccount={selector => selector(account)} usePlatformPage={selector => selector(null)}
    t={key => copy[key as AccountKey]} />)
  expect(screen.getByRole('dialog', { name: copy.quotaTitle }).textContent).toContain(copy.quotaDescription)
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: copy.quotaSubscribe })) })
  expect(open).toHaveBeenCalledWith('top-up', expect.any(Function))
})
