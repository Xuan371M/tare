import { describe, expect, it } from 'vitest'
import { dialInSuggestion } from './dialin'

describe('dialInSuggestion espresso', () => {
  it('prioritizes sour taste over time and mentions the shot', () => {
    const result = dialInSuggestion('Espresso', 28, 'sour')
    expect(result).toBe('Tastes sour, so it is under-extracted. Grind finer to slow the shot.')
  })

  it('prioritizes bitter taste over time and mentions the shot', () => {
    const result = dialInSuggestion('Espresso', 28, 'bitter')
    expect(result).toBe('Tastes bitter, so it is over-extracted. Grind coarser to speed up the shot.')
  })

  it('uses the time window below target when no taste', () => {
    const result = dialInSuggestion('Espresso', 20)
    expect(result).toBe('Shot ran fast, below the target window. Grind finer to slow it down.')
  })

  it('uses the time window above target when no taste', () => {
    const result = dialInSuggestion('Espresso', 40)
    expect(result).toBe('Shot ran slow, above the target window. Grind coarser to speed it up.')
  })

  it('reports dialed in when inside the window and balanced', () => {
    const result = dialInSuggestion('Espresso', 28, 'balanced')
    expect(result).toBe('Shot landed in the target window. Dialed in, save this recipe.')
  })

  it('treats the window edges as inside', () => {
    expect(dialInSuggestion('Espresso', 25)).toBe(
      'Shot landed in the target window. Dialed in, save this recipe.',
    )
    expect(dialInSuggestion('Espresso', 32)).toBe(
      'Shot landed in the target window. Dialed in, save this recipe.',
    )
  })
})

describe('dialInSuggestion pour over', () => {
  it('prioritizes sour taste and mentions the pour', () => {
    const result = dialInSuggestion('V60', 165, 'sour')
    expect(result).toBe('Tastes sour, so it is under-extracted. Grind finer and pour a touch slower.')
  })

  it('prioritizes bitter taste and mentions the pour', () => {
    const result = dialInSuggestion('Chemex', 240, 'bitter')
    expect(result).toBe('Tastes bitter, so it is over-extracted. Grind coarser and pour a touch faster.')
  })

  it('uses the time window below target when balanced', () => {
    const result = dialInSuggestion('V60', 120, 'balanced')
    expect(result).toBe('Drawdown ran fast, below the target window. Grind finer to slow the pour.')
  })

  it('uses the time window above target when no taste', () => {
    const result = dialInSuggestion('Kalita', 240)
    expect(result).toBe('Drawdown ran slow, above the target window. Grind coarser to speed the pour.')
  })

  it('reports dialed in when inside the window', () => {
    const result = dialInSuggestion('AeroPress', 90)
    expect(result).toBe('Drawdown landed in the target window. Dialed in, save this recipe.')
  })
})

describe('dialInSuggestion immersion', () => {
  it('suggests steeping longer when sour', () => {
    const result = dialInSuggestion('FrenchPress', 240, 'sour')
    expect(result).toBe('Tastes sour or weak, so it is under-extracted. Steep longer or add coffee.')
  })

  it('suggests steeping less when bitter', () => {
    const result = dialInSuggestion('ColdBrew', 57600, 'bitter')
    expect(result).toBe('Tastes bitter, so it is over-extracted. Steep less or grind coarser.')
  })

  it('saves the recipe when balanced', () => {
    const result = dialInSuggestion('FrenchPress', 240, 'balanced')
    expect(result).toBe('Tastes balanced. Save this recipe and keep the steep time.')
  })

  it('gives a neutral prompt when no taste', () => {
    const result = dialInSuggestion('ColdBrew', 57600)
    expect(result).toBe('Immersion brew. Note the steep time, then adjust by taste next time.')
  })

  it('ignores the time window for immersion methods', () => {
    expect(dialInSuggestion('FrenchPress', 10, 'sour')).toBe(
      'Tastes sour or weak, so it is under-extracted. Steep longer or add coffee.',
    )
  })
})

describe('dialInSuggestion other', () => {
  it('handles sour taste', () => {
    expect(dialInSuggestion('Other', 0, 'sour')).toBe(
      'Tastes sour, so it is under-extracted. Grind finer or brew longer.',
    )
  })

  it('handles bitter taste', () => {
    expect(dialInSuggestion('Other', 0, 'bitter')).toBe(
      'Tastes bitter, so it is over-extracted. Grind coarser or brew shorter.',
    )
  })

  it('handles balanced taste', () => {
    expect(dialInSuggestion('Other', 0, 'balanced')).toBe('Tastes balanced. Save this recipe.')
  })

  it('gives a neutral prompt with no taste', () => {
    expect(dialInSuggestion('Other', 0)).toBe(
      'No strong target for this method. Adjust grind and time by taste.',
    )
  })
})
