import { describe, expect, it } from 'vitest'
import {
  BLOOM_SECONDS,
  classifyWindow,
  currentPhase,
  phaseModel,
} from './timerPhases'

describe('phaseModel', () => {
  it('gives espresso a single shot phase', () => {
    expect(phaseModel('espresso')).toEqual(['Shot'])
  })

  it('gives pourover a bloom then pour model', () => {
    expect(phaseModel('pourover')).toEqual(['Bloom', 'Pour'])
  })

  it('gives immersion a single steep phase', () => {
    expect(phaseModel('immersion')).toEqual(['Steep'])
  })

  it('gives other a generic brew phase', () => {
    expect(phaseModel('other')).toEqual(['Brew'])
  })
})

describe('classifyWindow', () => {
  it('reads an espresso shot below the window', () => {
    expect(classifyWindow('Espresso', 20)).toBe('below')
  })

  it('reads an espresso shot inside the window', () => {
    expect(classifyWindow('Espresso', 28)).toBe('inside')
  })

  it('reads an espresso shot above the window', () => {
    expect(classifyWindow('Espresso', 40)).toBe('above')
  })

  it('treats the window edges as inside', () => {
    expect(classifyWindow('Espresso', 25)).toBe('inside')
    expect(classifyWindow('Espresso', 32)).toBe('inside')
  })

  it('classifies a pourover drawdown against its window', () => {
    expect(classifyWindow('V60', 120)).toBe('below')
    expect(classifyWindow('V60', 165)).toBe('inside')
    expect(classifyWindow('V60', 200)).toBe('above')
  })

  it('always reads inside when the method has no window', () => {
    expect(classifyWindow('Other', 0)).toBe('inside')
    expect(classifyWindow('Other', 999)).toBe('inside')
  })
})

describe('currentPhase pourover transitions', () => {
  it('starts in the bloom with no laps before the bloom ends', () => {
    const phase = currentPhase('V60', 20, [])
    expect(phase.label).toBe('Bloom')
    expect(phase.inBloom).toBe(true)
    expect(phase.index).toBe(0)
  })

  it('leaves the bloom once the bloom seconds pass', () => {
    const phase = currentPhase('V60', BLOOM_SECONDS + 1, [])
    expect(phase.label).toBe('Pour')
    expect(phase.inBloom).toBe(false)
    expect(phase.index).toBe(1)
  })

  it('leaves the bloom as soon as the first lap is recorded', () => {
    const phase = currentPhase('V60', 20, [20])
    expect(phase.label).toBe('Pour 2')
    expect(phase.inBloom).toBe(false)
  })

  it('numbers later pours from the lap count', () => {
    const phase = currentPhase('V60', 90, [45, 70])
    expect(phase.label).toBe('Pour 3')
    expect(phase.inBloom).toBe(false)
  })
})

describe('currentPhase non pourover', () => {
  it('keeps espresso in a single shot phase with a window read', () => {
    const phase = currentPhase('Espresso', 28, [])
    expect(phase.label).toBe('Shot')
    expect(phase.inBloom).toBe(false)
    expect(phase.window).toBe('inside')
  })

  it('keeps immersion in a single steep phase', () => {
    const phase = currentPhase('FrenchPress', 100, [])
    expect(phase.label).toBe('Steep')
    expect(phase.inBloom).toBe(false)
  })

  it('reports the window for an espresso shot that ran fast', () => {
    const phase = currentPhase('Espresso', 18, [])
    expect(phase.window).toBe('below')
  })
})
