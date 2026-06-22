import type { BrewMethod, MethodCategory, MethodPreset } from '../storage/types'

export const methodPresets: Record<BrewMethod, MethodPreset> = {
  Espresso: {
    method: 'Espresso',
    category: 'espresso',
    defaultRatio: 2,
    steps: [
      'Dose and distribute the grounds',
      'Tamp level with firm pressure',
      'Lock in and start the shot',
      'Stop at the target yield',
    ],
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
  },
  V60: {
    method: 'V60',
    category: 'pourover',
    defaultRatio: 16,
    steps: [
      'Rinse the filter and add grounds',
      'Bloom with twice the dose for 45 seconds',
      'Pour in slow steady spirals',
      'Let the bed draw down',
    ],
    targetTimeMinSec: 150,
    targetTimeMaxSec: 180,
  },
  Chemex: {
    method: 'Chemex',
    category: 'pourover',
    defaultRatio: 16.7,
    steps: [
      'Rinse the thick filter well',
      'Bloom for 45 seconds',
      'Pour in slow pulses to keep the level steady',
      'Let the full batch draw down',
    ],
    targetTimeMinSec: 210,
    targetTimeMaxSec: 270,
  },
  AeroPress: {
    method: 'AeroPress',
    category: 'pourover',
    defaultRatio: 14,
    steps: [
      'Add grounds and start the timer',
      'Pour all the water and stir',
      'Insert the plunger and steep',
      'Press down slow and steady',
    ],
    targetTimeMinSec: 60,
    targetTimeMaxSec: 120,
  },
  Kalita: {
    method: 'Kalita',
    category: 'pourover',
    defaultRatio: 16,
    steps: [
      'Rinse the wave filter and add grounds',
      'Bloom for 45 seconds',
      'Pour in even pulses across the flat bed',
      'Let the bed draw down',
    ],
    targetTimeMinSec: 150,
    targetTimeMaxSec: 210,
  },
  FrenchPress: {
    method: 'FrenchPress',
    category: 'immersion',
    defaultRatio: 15,
    steps: [
      'Add coarse grounds to the carafe',
      'Pour all the water and start the timer',
      'Steep for four minutes',
      'Break the crust, then press slow',
    ],
    targetTimeMinSec: 240,
    targetTimeMaxSec: 240,
  },
  ColdBrew: {
    method: 'ColdBrew',
    category: 'immersion',
    defaultRatio: 9,
    steps: [
      'Add coarse grounds and cold water',
      'Stir to wet all the grounds',
      'Steep in the fridge for 16 hours',
      'Filter the concentrate',
    ],
    targetTimeMinSec: 43200,
    targetTimeMaxSec: 72000,
  },
  Other: {
    method: 'Other',
    category: 'other',
    defaultRatio: 16,
    steps: [
      'Dose your coffee',
      'Add water',
      'Brew',
      'Taste and adjust',
    ],
    targetTimeMinSec: 0,
    targetTimeMaxSec: 0,
  },
}

export function presetFor(method: BrewMethod): MethodPreset {
  return methodPresets[method]
}

export function categoryFor(method: BrewMethod): MethodCategory {
  return methodPresets[method].category
}
