import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BillingFacade } from './purchase'
import { requestPro, restorePro, setBillingFacade } from './purchase'

let nativePlatform = false

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => nativePlatform,
    getPlatform: () => (nativePlatform ? 'ios' : 'web'),
  },
}))

function makeFacade(overrides: Partial<BillingFacade>): BillingFacade {
  return {
    initialize: async () => true,
    order: async () => true,
    owned: () => true,
    restore: async () => {},
    ...overrides,
  }
}

beforeEach(() => {
  nativePlatform = false
  setBillingFacade(null)
})

afterEach(() => {
  setBillingFacade(null)
})

describe('web and dev build', () => {
  it('grants the unlock without touching a store', async () => {
    nativePlatform = false
    expect(await requestPro()).toBe('granted')
  })

  it('grants restore without touching a store', async () => {
    nativePlatform = false
    expect(await restorePro()).toBe('granted')
  })

  it('grants on native when no facade is wired yet', async () => {
    nativePlatform = true
    expect(await requestPro()).toBe('granted')
  })
})

describe('native purchase through an injected facade', () => {
  it('grants when the order succeeds and the product is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => true, owned: () => true }))
    expect(await requestPro()).toBe('granted')
  })

  it('fails when the user cancels or the payment errors', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => false, owned: () => false }))
    expect(await requestPro()).toBe('failed')
  })

  it('fails when the order completes but ownership is not recorded', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => true, owned: () => false }))
    expect(await requestPro()).toBe('failed')
  })

  it('reports unavailable when the store cannot initialize', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ initialize: async () => false }))
    expect(await requestPro()).toBe('unavailable')
  })
})

describe('native restore through an injected facade', () => {
  it('grants when the non-consumable is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ owned: () => true }))
    expect(await restorePro()).toBe('granted')
  })

  it('fails when nothing is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ owned: () => false }))
    expect(await restorePro()).toBe('failed')
  })

  it('reports unavailable when the store cannot initialize', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ initialize: async () => false }))
    expect(await restorePro()).toBe('unavailable')
  })
})
