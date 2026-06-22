import type { BrewMethod, MethodCategory } from '../storage/types'
import { categoryFor, presetFor } from './presets'

export const BLOOM_SECONDS = 45

export type WindowState = 'below' | 'inside' | 'above'

export type TimerPhase = {
  label: string
  index: number
  window: WindowState
  inBloom: boolean
}

export function phaseModel(category: MethodCategory): string[] {
  if (category === 'espresso') {
    return ['Shot']
  }

  if (category === 'pourover') {
    return ['Bloom', 'Pour']
  }

  if (category === 'immersion') {
    return ['Steep']
  }

  return ['Brew']
}

export function classifyWindow(
  method: BrewMethod,
  elapsedSec: number,
): WindowState {
  const preset = presetFor(method)

  if (preset.targetTimeMaxSec <= 0) {
    return 'inside'
  }

  if (elapsedSec < preset.targetTimeMinSec) {
    return 'below'
  }

  if (elapsedSec > preset.targetTimeMaxSec) {
    return 'above'
  }

  return 'inside'
}

function pourLabel(lapCount: number): string {
  if (lapCount <= 0) {
    return 'Pour'
  }

  return `Pour ${lapCount + 1}`
}

export function currentPhase(
  method: BrewMethod,
  elapsedSec: number,
  laps: number[],
): TimerPhase {
  const category = categoryFor(method)
  const window = classifyWindow(method, elapsedSec)

  if (category === 'pourover') {
    const lapCount = laps.length
    const stillBlooming = lapCount === 0 && elapsedSec < BLOOM_SECONDS

    if (stillBlooming) {
      return {
        label: 'Bloom',
        index: 0,
        window,
        inBloom: true,
      }
    }

    return {
      label: pourLabel(lapCount),
      index: 1,
      window,
      inBloom: false,
    }
  }

  const labels = phaseModel(category)

  return {
    label: labels[0],
    index: 0,
    window,
    inBloom: false,
  }
}
