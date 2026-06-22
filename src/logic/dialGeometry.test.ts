import { describe, expect, it } from 'vitest'
import {
  DIAL_SWEEP,
  angleToRatio,
  dialRange,
  fractionToRatio,
  isMajorTick,
  ratioToAngle,
  ratioToFraction,
  roundRatio,
  tickFractions,
} from './dialGeometry'

describe('dialRange', () => {
  it('uses a fine range for espresso', () => {
    const range = dialRange('espresso')
    expect(range.min).toBe(1)
    expect(range.max).toBe(3)
    expect(range.step).toBe(0.1)
  })

  it('uses a wide range for pourover and immersion', () => {
    for (const category of ['pourover', 'immersion', 'other'] as const) {
      const range = dialRange(category)
      expect(range.min).toBe(8)
      expect(range.max).toBe(20)
      expect(range.step).toBe(0.5)
    }
  })
})

describe('roundRatio', () => {
  it('snaps espresso ratios to a tenth', () => {
    expect(roundRatio(2.04, 'espresso')).toBe(2)
    expect(roundRatio(2.06, 'espresso')).toBe(2.1)
  })

  it('snaps brew ratios to a half', () => {
    expect(roundRatio(16.2, 'pourover')).toBe(16)
    expect(roundRatio(16.3, 'pourover')).toBe(16.5)
  })

  it('clamps below the range minimum', () => {
    expect(roundRatio(0.2, 'espresso')).toBe(1)
    expect(roundRatio(3, 'pourover')).toBe(8)
  })

  it('clamps above the range maximum', () => {
    expect(roundRatio(9, 'espresso')).toBe(3)
    expect(roundRatio(40, 'pourover')).toBe(20)
  })
})

describe('angle and ratio round trips', () => {
  it('maps the range minimum to a zero angle', () => {
    expect(ratioToAngle(1, 'espresso')).toBeCloseTo(0, 10)
    expect(ratioToAngle(8, 'pourover')).toBeCloseTo(0, 10)
  })

  it('maps the range maximum to the full sweep', () => {
    expect(ratioToAngle(3, 'espresso')).toBeCloseTo(DIAL_SWEEP, 10)
    expect(ratioToAngle(20, 'pourover')).toBeCloseTo(DIAL_SWEEP, 10)
  })

  it('round trips a snapped espresso ratio through the angle', () => {
    const start = 2.5
    const angle = ratioToAngle(start, 'espresso')
    expect(angleToRatio(angle, 'espresso')).toBeCloseTo(start, 10)
  })

  it('round trips a snapped brew ratio through the angle', () => {
    const start = 16.5
    const angle = ratioToAngle(start, 'pourover')
    expect(angleToRatio(angle, 'pourover')).toBeCloseTo(start, 10)
  })

  it('round trips through the fraction within rounding', () => {
    const start = 14.5
    const fraction = ratioToFraction(start, 'pourover')
    expect(fractionToRatio(fraction, 'pourover')).toBeCloseTo(start, 10)
  })

  it('clamps an angle past the sweep to the maximum ratio', () => {
    expect(angleToRatio(DIAL_SWEEP * 2, 'espresso')).toBe(3)
  })

  it('clamps a negative angle to the minimum ratio', () => {
    expect(angleToRatio(-1, 'pourover')).toBe(8)
  })
})

describe('tickFractions', () => {
  it('returns one fraction per espresso tick spanning zero to one', () => {
    const fractions = tickFractions('espresso')
    expect(fractions).toHaveLength(dialRange('espresso').ticks)
    expect(fractions[0]).toBeCloseTo(0, 10)
    expect(fractions[fractions.length - 1]).toBeCloseTo(1, 10)
  })

  it('returns one fraction per brew tick spanning zero to one', () => {
    const fractions = tickFractions('pourover')
    expect(fractions).toHaveLength(dialRange('pourover').ticks)
    expect(fractions[0]).toBeCloseTo(0, 10)
    expect(fractions[fractions.length - 1]).toBeCloseTo(1, 10)
  })

  it('marks every fifth tick as major', () => {
    expect(isMajorTick(0)).toBe(true)
    expect(isMajorTick(5)).toBe(true)
    expect(isMajorTick(3)).toBe(false)
  })
})
