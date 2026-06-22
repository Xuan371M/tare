import type { MethodCategory } from '../storage/types'

export const DIAL_SWEEP = 0.75

export type DialRange = {
  min: number
  max: number
  step: number
  ticks: number
}

const ESPRESSO_RANGE: DialRange = {
  min: 1,
  max: 3,
  step: 0.1,
  ticks: 21,
}

const BREW_RANGE: DialRange = {
  min: 8,
  max: 20,
  step: 0.5,
  ticks: 25,
}

export function dialRange(category: MethodCategory): DialRange {
  if (category === 'espresso') {
    return ESPRESSO_RANGE
  }

  return BREW_RANGE
}

function clamp(value: number, low: number, high: number): number {
  if (value < low) {
    return low
  }

  if (value > high) {
    return high
  }

  return value
}

export function roundRatio(ratioValue: number, category: MethodCategory): number {
  const range = dialRange(category)
  const clamped = clamp(ratioValue, range.min, range.max)
  const steps = Math.round((clamped - range.min) / range.step)
  const snapped = range.min + steps * range.step
  return Math.round(snapped * 100) / 100
}

export function ratioToFraction(ratioValue: number, category: MethodCategory): number {
  const range = dialRange(category)
  const clamped = clamp(ratioValue, range.min, range.max)
  return (clamped - range.min) / (range.max - range.min)
}

export function fractionToRatio(fraction: number, category: MethodCategory): number {
  const range = dialRange(category)
  const clamped = clamp(fraction, 0, 1)
  const raw = range.min + clamped * (range.max - range.min)
  return roundRatio(raw, category)
}

export function ratioToAngle(ratioValue: number, category: MethodCategory): number {
  return ratioToFraction(ratioValue, category) * DIAL_SWEEP
}

export function angleToRatio(angle: number, category: MethodCategory): number {
  const clamped = clamp(angle, 0, DIAL_SWEEP)
  return fractionToRatio(clamped / DIAL_SWEEP, category)
}

export function tickFractions(category: MethodCategory): number[] {
  const range = dialRange(category)
  const fractions: number[] = []
  for (let index = 0; index < range.ticks; index += 1) {
    fractions.push(index / (range.ticks - 1))
  }
  return fractions
}

export function isMajorTick(index: number): boolean {
  return index % 5 === 0
}
