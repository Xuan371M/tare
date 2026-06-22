import { describe, expect, it } from 'vitest'
import {
  formatClock,
  formatDate,
  joinTags,
  methodLabel,
  parseClock,
  parseTags,
  roastLevelLabel,
  tasteFromNotes,
} from './format'

describe('methodLabel', () => {
  it('spaces out compound method names', () => {
    expect(methodLabel('FrenchPress')).toBe('French press')
    expect(methodLabel('ColdBrew')).toBe('Cold brew')
  })

  it('keeps single word methods intact', () => {
    expect(methodLabel('Espresso')).toBe('Espresso')
    expect(methodLabel('V60')).toBe('V60')
  })
})

describe('roastLevelLabel', () => {
  it('renders readable roast labels', () => {
    expect(roastLevelLabel('MediumDark')).toBe('Medium dark')
    expect(roastLevelLabel('Light')).toBe('Light')
  })
})

describe('formatClock', () => {
  it('formats seconds into mm:ss', () => {
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(9)).toBe('0:09')
    expect(formatClock(75)).toBe('1:15')
    expect(formatClock(150)).toBe('2:30')
  })

  it('floors fractional seconds and guards bad input', () => {
    expect(formatClock(75.9)).toBe('1:15')
    expect(formatClock(-4)).toBe('0:00')
    expect(formatClock(Number.NaN)).toBe('0:00')
  })
})

describe('parseClock', () => {
  it('parses mm:ss input', () => {
    expect(parseClock('1:15')).toBe(75)
    expect(parseClock('2:30')).toBe(150)
    expect(parseClock('0:09')).toBe(9)
  })

  it('parses plain seconds', () => {
    expect(parseClock('28')).toBe(28)
  })

  it('rejects malformed clocks', () => {
    expect(parseClock('')).toBeNull()
    expect(parseClock('1:75')).toBeNull()
    expect(parseClock('1:2:3')).toBeNull()
    expect(parseClock('abc')).toBeNull()
    expect(parseClock('-5')).toBeNull()
  })
})

describe('formatDate', () => {
  it('renders a stable yyyy-mm-dd hh:mm string', () => {
    const fixed = new Date(2026, 5, 22, 8, 5).getTime()
    expect(formatDate(fixed)).toBe('2026-06-22 08:05')
  })

  it('guards empty timestamps', () => {
    expect(formatDate(0)).toBe('')
  })
})

describe('tasteFromNotes', () => {
  it('maps keywords to a taste note', () => {
    expect(tasteFromNotes('A bit sour up front')).toBe('sour')
    expect(tasteFromNotes('Quite bitter')).toBe('bitter')
    expect(tasteFromNotes('Nicely balanced')).toBe('balanced')
  })

  it('returns undefined when nothing matches', () => {
    expect(tasteFromNotes(undefined)).toBeUndefined()
    expect(tasteFromNotes('floral and bright')).toBeUndefined()
  })
})

describe('parseTags and joinTags', () => {
  it('splits and trims a comma list', () => {
    expect(parseTags('morning, , decaf ,office')).toEqual(['morning', 'decaf', 'office'])
  })

  it('joins tags back into a readable string', () => {
    expect(joinTags(['morning', 'decaf'])).toBe('morning, decaf')
    expect(parseTags(joinTags(['a', 'b']))).toEqual(['a', 'b'])
  })
})
