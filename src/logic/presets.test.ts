import { describe, expect, it } from 'vitest'
import { categoryFor, methodPresets, presetFor } from './presets'
import { BREW_METHODS, type BrewMethod } from '../storage/types'

describe('methodPresets', () => {
  it('has an entry for every brew method', () => {
    for (const method of BREW_METHODS) {
      expect(methodPresets[method]).toBeDefined()
      expect(methodPresets[method].method).toBe(method)
    }
  })

  it('gives every preset a positive default ratio and four steps', () => {
    for (const method of BREW_METHODS) {
      const preset = methodPresets[method]
      expect(preset.defaultRatio).toBeGreaterThan(0)
      expect(preset.steps).toHaveLength(4)
      for (const step of preset.steps) {
        expect(step.length).toBeGreaterThan(0)
      }
    }
  })

  it('keeps target windows ordered with min not above max', () => {
    for (const method of BREW_METHODS) {
      const preset = methodPresets[method]
      expect(preset.targetTimeMinSec).toBeLessThanOrEqual(preset.targetTimeMaxSec)
      expect(preset.targetTimeMinSec).toBeGreaterThanOrEqual(0)
    }
  })

  it('uses the documented specialty defaults', () => {
    expect(methodPresets.Espresso.defaultRatio).toBe(2)
    expect(methodPresets.Espresso.targetTimeMinSec).toBe(25)
    expect(methodPresets.Espresso.targetTimeMaxSec).toBe(32)
    expect(methodPresets.V60.defaultRatio).toBe(16)
    expect(methodPresets.V60.targetTimeMinSec).toBe(150)
    expect(methodPresets.V60.targetTimeMaxSec).toBe(180)
    expect(methodPresets.Chemex.defaultRatio).toBe(16.7)
    expect(methodPresets.Kalita.defaultRatio).toBe(16)
    expect(methodPresets.AeroPress.defaultRatio).toBe(14)
    expect(methodPresets.FrenchPress.defaultRatio).toBe(15)
    expect(methodPresets.ColdBrew.defaultRatio).toBe(9)
  })

  it('assigns the right category to each method', () => {
    expect(categoryFor('Espresso')).toBe('espresso')
    expect(categoryFor('V60')).toBe('pourover')
    expect(categoryFor('Chemex')).toBe('pourover')
    expect(categoryFor('Kalita')).toBe('pourover')
    expect(categoryFor('AeroPress')).toBe('pourover')
    expect(categoryFor('FrenchPress')).toBe('immersion')
    expect(categoryFor('ColdBrew')).toBe('immersion')
    expect(categoryFor('Other')).toBe('other')
  })

  it('returns the same object through presetFor', () => {
    const method: BrewMethod = 'V60'
    expect(presetFor(method)).toBe(methodPresets[method])
  })

  it('gives Other a zero target window', () => {
    expect(methodPresets.Other.targetTimeMinSec).toBe(0)
    expect(methodPresets.Other.targetTimeMaxSec).toBe(0)
  })
})
