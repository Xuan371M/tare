import type { BrewMethod, RoastLevel, TasteNote } from '../storage/types'

const METHOD_LABELS: Record<BrewMethod, string> = {
  Espresso: 'Espresso',
  V60: 'V60',
  Chemex: 'Chemex',
  AeroPress: 'AeroPress',
  FrenchPress: 'French press',
  Kalita: 'Kalita',
  ColdBrew: 'Cold brew',
  Other: 'Other',
}

const ROAST_LABELS: Record<RoastLevel, string> = {
  Light: 'Light',
  MediumLight: 'Medium light',
  Medium: 'Medium',
  MediumDark: 'Medium dark',
  Dark: 'Dark',
}

export function methodLabel(method: BrewMethod): string {
  return METHOD_LABELS[method]
}

export function roastLevelLabel(level: RoastLevel): string {
  return ROAST_LABELS[level]
}

export function formatClock(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '0:00'
  }

  const whole = Math.floor(totalSeconds)
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  const paddedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`
  return `${minutes}:${paddedSeconds}`
}

export function parseClock(text: string): number | null {
  const trimmed = text.trim()

  if (trimmed.length === 0) {
    return null
  }

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':')
    if (parts.length !== 2) {
      return null
    }

    const minutes = Number(parts[0])
    const seconds = Number(parts[1])

    if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) {
      return null
    }

    if (minutes < 0 || seconds < 0 || seconds >= 60) {
      return null
    }

    return Math.floor(minutes) * 60 + Math.floor(seconds)
  }

  const asSeconds = Number(trimmed)
  if (!Number.isFinite(asSeconds) || asSeconds < 0) {
    return null
  }

  return Math.floor(asSeconds)
}

export function formatDate(createdAt: number): string {
  if (!Number.isFinite(createdAt) || createdAt <= 0) {
    return ''
  }

  const date = new Date(createdAt)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hours = `${date.getHours()}`.padStart(2, '0')
  const minutes = `${date.getMinutes()}`.padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

export function tasteFromNotes(notes?: string): TasteNote | undefined {
  if (notes === undefined) {
    return undefined
  }

  const lowered = notes.toLowerCase()

  if (lowered.includes('sour')) {
    return 'sour'
  }

  if (lowered.includes('bitter')) {
    return 'bitter'
  }

  if (lowered.includes('balanced')) {
    return 'balanced'
  }

  return undefined
}

export function parseTags(text: string): string[] {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
}

export function joinTags(tags: string[]): string {
  return tags.join(', ')
}
