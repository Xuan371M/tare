import { describe, expect, it } from 'vitest'
import { doseFromYield, formatRatio, ratio, yieldFromRatio } from './ratio'

describe('ratio', () => {
  it('computes yield over dose', () => {
    expect(ratio(18, 36)).toBe(2)
    expect(ratio(15, 240)).toBe(16)
  })

  it('guards divide by zero with a zero dose', () => {
    expect(ratio(0, 36)).toBe(0)
  })

  it('guards a negative dose', () => {
    expect(ratio(-5, 36)).toBe(0)
  })
})

describe('formatRatio', () => {
  it('formats to one decimal as one to n', () => {
    expect(formatRatio(18, 36)).toBe('1:2.0')
    expect(formatRatio(15, 240)).toBe('1:16.0')
    expect(formatRatio(15, 250)).toBe('1:16.7')
  })

  it('returns one to zero when dose is zero', () => {
    expect(formatRatio(0, 36)).toBe('1:0.0')
  })

  it('returns one to zero when yield is zero', () => {
    expect(formatRatio(18, 0)).toBe('1:0.0')
  })
})

describe('yieldFromRatio and doseFromYield', () => {
  it('derives yield from dose and ratio', () => {
    expect(yieldFromRatio(18, 2)).toBe(36)
    expect(yieldFromRatio(15, 16)).toBe(240)
  })

  it('derives dose from yield and ratio', () => {
    expect(doseFromYield(36, 2)).toBe(18)
    expect(doseFromYield(240, 16)).toBe(15)
  })

  it('round trips dose to yield to dose', () => {
    const dose = 18
    const targetRatio = 2.5
    const computedYield = yieldFromRatio(dose, targetRatio)
    expect(doseFromYield(computedYield, targetRatio)).toBeCloseTo(dose, 10)
  })

  it('round trips yield to dose to yield', () => {
    const target = 250
    const targetRatio = 16.7
    const computedDose = doseFromYield(target, targetRatio)
    expect(yieldFromRatio(computedDose, targetRatio)).toBeCloseTo(target, 10)
  })

  it('guards zero and negative inputs', () => {
    expect(yieldFromRatio(0, 2)).toBe(0)
    expect(yieldFromRatio(18, 0)).toBe(0)
    expect(doseFromYield(0, 2)).toBe(0)
    expect(doseFromYield(36, 0)).toBe(0)
    expect(yieldFromRatio(-1, 2)).toBe(0)
    expect(doseFromYield(-1, 2)).toBe(0)
  })
})
