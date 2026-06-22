import type { BrewMethod, TasteNote } from '../storage/types'
import { categoryFor, presetFor } from './presets'

function grindSensitiveByTaste(category: 'espresso' | 'pourover', taste: 'sour' | 'bitter'): string {
  if (category === 'espresso') {
    if (taste === 'sour') {
      return 'Tastes sour, so it is under-extracted. Grind finer to slow the shot.'
    }

    return 'Tastes bitter, so it is over-extracted. Grind coarser to speed up the shot.'
  }

  if (taste === 'sour') {
    return 'Tastes sour, so it is under-extracted. Grind finer and pour a touch slower.'
  }

  return 'Tastes bitter, so it is over-extracted. Grind coarser and pour a touch faster.'
}

function grindSensitiveByTime(
  category: 'espresso' | 'pourover',
  method: BrewMethod,
  timeSec: number,
): string {
  const preset = presetFor(method)

  if (timeSec < preset.targetTimeMinSec) {
    if (category === 'espresso') {
      return 'Shot ran fast, below the target window. Grind finer to slow it down.'
    }

    return 'Drawdown ran fast, below the target window. Grind finer to slow the pour.'
  }

  if (timeSec > preset.targetTimeMaxSec) {
    if (category === 'espresso') {
      return 'Shot ran slow, above the target window. Grind coarser to speed it up.'
    }

    return 'Drawdown ran slow, above the target window. Grind coarser to speed the pour.'
  }

  if (category === 'espresso') {
    return 'Shot landed in the target window. Dialed in, save this recipe.'
  }

  return 'Drawdown landed in the target window. Dialed in, save this recipe.'
}

function immersionSuggestion(taste?: TasteNote): string {
  if (taste === 'sour') {
    return 'Tastes sour or weak, so it is under-extracted. Steep longer or add coffee.'
  }

  if (taste === 'bitter') {
    return 'Tastes bitter, so it is over-extracted. Steep less or grind coarser.'
  }

  if (taste === 'balanced') {
    return 'Tastes balanced. Save this recipe and keep the steep time.'
  }

  return 'Immersion brew. Note the steep time, then adjust by taste next time.'
}

export function dialInSuggestion(method: BrewMethod, timeSec: number, taste?: TasteNote): string {
  const category = categoryFor(method)

  if (category === 'immersion') {
    return immersionSuggestion(taste)
  }

  if (category === 'espresso' || category === 'pourover') {
    if (taste === 'sour' || taste === 'bitter') {
      return grindSensitiveByTaste(category, taste)
    }

    return grindSensitiveByTime(category, method, timeSec)
  }

  if (taste === 'sour') {
    return 'Tastes sour, so it is under-extracted. Grind finer or brew longer.'
  }

  if (taste === 'bitter') {
    return 'Tastes bitter, so it is over-extracted. Grind coarser or brew shorter.'
  }

  if (taste === 'balanced') {
    return 'Tastes balanced. Save this recipe.'
  }

  return 'No strong target for this method. Adjust grind and time by taste.'
}
