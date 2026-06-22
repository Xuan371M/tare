export type BrewMethod =
  | 'Espresso'
  | 'V60'
  | 'Chemex'
  | 'AeroPress'
  | 'FrenchPress'
  | 'Kalita'
  | 'ColdBrew'
  | 'Other'

export const BREW_METHODS: BrewMethod[] = [
  'Espresso',
  'V60',
  'Chemex',
  'AeroPress',
  'FrenchPress',
  'Kalita',
  'ColdBrew',
  'Other',
]

export type RoastLevel = 'Light' | 'MediumLight' | 'Medium' | 'MediumDark' | 'Dark'

export type Bean = {
  id: string
  roaster: string
  name: string
  origin?: string
  process?: string
  roastLevel?: RoastLevel
  roastDate?: string
  notes?: string
  photo?: string
  createdAt: number
}

export type TasteNote = 'sour' | 'balanced' | 'bitter'

export type Brew = {
  id: string
  beanId: string
  method: BrewMethod
  doseG: number
  yieldG: number
  grind?: string
  waterTempC?: number
  timeSec?: number
  tasteNotes?: string
  rating?: number
  tags: string[]
  createdAt: number
}

export type MethodCategory = 'espresso' | 'pourover' | 'immersion' | 'other'

export type MethodPreset = {
  method: BrewMethod
  category: MethodCategory
  defaultRatio: number
  steps: string[]
  targetTimeMinSec: number
  targetTimeMaxSec: number
}

export type Settings = {
  id: number
  unlocked: boolean
  use24h: boolean
  defaultMethod: BrewMethod
}

export const SETTINGS_ID = 1

export const DEFAULT_SETTINGS: Settings = {
  id: SETTINGS_ID,
  unlocked: false,
  use24h: true,
  defaultMethod: 'V60',
}
