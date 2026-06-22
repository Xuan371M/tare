import { describe, expect, it } from 'vitest'
import {
  FREE_BEAN_LIMIT,
  FREE_BREW_LIMIT,
  PRO_PRODUCT_ID,
  canAddBean,
  canAddBrew,
  canExportData,
  remainingBeans,
  remainingBrews,
} from './entitlements'

describe('product id and limits', () => {
  it('uses the tare_pro product id', () => {
    expect(PRO_PRODUCT_ID).toBe('tare_pro')
  })

  it('frees fifteen brews and five beans', () => {
    expect(FREE_BREW_LIMIT).toBe(15)
    expect(FREE_BEAN_LIMIT).toBe(5)
  })
})

describe('canAddBrew', () => {
  it('allows adding while under the free limit', () => {
    expect(canAddBrew(0, false)).toBe(true)
    expect(canAddBrew(14, false)).toBe(true)
  })

  it('blocks adding at the free limit', () => {
    expect(canAddBrew(15, false)).toBe(false)
  })

  it('blocks adding above the free limit', () => {
    expect(canAddBrew(20, false)).toBe(false)
  })

  it('always allows when unlocked', () => {
    expect(canAddBrew(15, true)).toBe(true)
    expect(canAddBrew(9999, true)).toBe(true)
  })
})

describe('canAddBean', () => {
  it('allows adding while under the free limit', () => {
    expect(canAddBean(0, false)).toBe(true)
    expect(canAddBean(4, false)).toBe(true)
  })

  it('blocks adding at the free limit', () => {
    expect(canAddBean(5, false)).toBe(false)
  })

  it('blocks adding above the free limit', () => {
    expect(canAddBean(8, false)).toBe(false)
  })

  it('always allows when unlocked', () => {
    expect(canAddBean(5, true)).toBe(true)
    expect(canAddBean(9999, true)).toBe(true)
  })
})

describe('remainingBrews', () => {
  it('counts down from the free limit', () => {
    expect(remainingBrews(0, false)).toBe(15)
    expect(remainingBrews(14, false)).toBe(1)
  })

  it('never reports below zero', () => {
    expect(remainingBrews(15, false)).toBe(0)
    expect(remainingBrews(40, false)).toBe(0)
  })

  it('returns null when unlocked', () => {
    expect(remainingBrews(3, true)).toBe(null)
  })
})

describe('remainingBeans', () => {
  it('counts down from the free limit', () => {
    expect(remainingBeans(0, false)).toBe(5)
    expect(remainingBeans(4, false)).toBe(1)
  })

  it('never reports below zero', () => {
    expect(remainingBeans(5, false)).toBe(0)
    expect(remainingBeans(12, false)).toBe(0)
  })

  it('returns null when unlocked', () => {
    expect(remainingBeans(2, true)).toBe(null)
  })
})

describe('canExportData', () => {
  it('denies export when locked', () => {
    expect(canExportData(false)).toBe(false)
  })

  it('allows export when unlocked', () => {
    expect(canExportData(true)).toBe(true)
  })
})
