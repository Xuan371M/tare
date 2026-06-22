import { describe, expect, it } from 'vitest'
import { generateBrewsCsv } from './csv'
import type { Bean, Brew } from '../storage/types'

const HEADER = 'bean,method,dose,yield,ratio,grind,temp,time,rating,taste,date'

function makeBean(overrides: Partial<Bean> = {}): Bean {
  return {
    id: 'bean-1',
    roaster: 'Onyx',
    name: 'Geometry',
    createdAt: 1000,
    ...overrides,
  }
}

function makeBrew(overrides: Partial<Brew> = {}): Brew {
  return {
    id: 'brew-1',
    beanId: 'bean-1',
    method: 'V60',
    doseG: 15,
    yieldG: 240,
    grind: '6.5',
    waterTempC: 94,
    timeSec: 165,
    tasteNotes: 'sweet',
    rating: 4,
    tags: ['morning'],
    createdAt: 2000,
    ...overrides,
  }
}

describe('generateBrewsCsv', () => {
  it('returns only the header for no brews', () => {
    expect(generateBrewsCsv([], [makeBean()])).toBe(HEADER)
  })

  it('emits one row per brew with the expected columns', () => {
    const csv = generateBrewsCsv([makeBrew()], [makeBean()])
    const lines = csv.split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toBe(HEADER)
    expect(lines[1].startsWith('Onyx Geometry,V60,15,240,1:16.0,6.5,94,2:45,4,sweet,')).toBe(true)
  })

  it('sorts rows oldest first by created time', () => {
    const brews = [
      makeBrew({ id: 'brew-c', createdAt: 3000, method: 'Chemex' }),
      makeBrew({ id: 'brew-a', createdAt: 1000, method: 'AeroPress' }),
      makeBrew({ id: 'brew-b', createdAt: 2000, method: 'Espresso' }),
    ]
    const lines = generateBrewsCsv(brews, [makeBean()]).split('\n')
    expect(lines[1].includes(',AeroPress,')).toBe(true)
    expect(lines[2].includes(',Espresso,')).toBe(true)
    expect(lines[3].includes(',Chemex,')).toBe(true)
  })

  it('leaves missing optional fields blank', () => {
    const brew = makeBrew({
      grind: undefined,
      waterTempC: undefined,
      timeSec: undefined,
      rating: undefined,
      tasteNotes: undefined,
    })
    const lines = generateBrewsCsv([brew], [makeBean()]).split('\n')
    expect(lines[1].startsWith('Onyx Geometry,V60,15,240,1:16.0,,,,,,')).toBe(true)
  })

  it('falls back to the bean id when the bean is missing', () => {
    const csv = generateBrewsCsv([makeBrew({ beanId: 'ghost' })], [])
    expect(csv.split('\n')[1].startsWith('ghost,')).toBe(true)
  })

  it('escapes fields containing commas', () => {
    const bean = makeBean({ roaster: 'Eat, Drink', name: 'Blend' })
    const csv = generateBrewsCsv([makeBrew()], [bean])
    expect(csv).toContain('"Eat, Drink Blend"')
  })

  it('escapes fields containing quotes by doubling them', () => {
    const csv = generateBrewsCsv([makeBrew({ tasteNotes: 'said "hi"' })], [makeBean()])
    expect(csv).toContain('"said ""hi"""')
  })

  it('escapes notes containing newlines', () => {
    const csv = generateBrewsCsv([makeBrew({ tasteNotes: 'line1\nline2' })], [makeBean()])
    expect(csv).toContain('"line1\nline2"')
  })

  it('neutralizes formula injection by prefixing a quote', () => {
    const csv = generateBrewsCsv([makeBrew({ grind: '=HYPERLINK(1)' })], [makeBean()])
    expect(csv).toContain(",'=HYPERLINK(1),")
  })

  it('produces ASCII only output', () => {
    const csv = generateBrewsCsv(
      [makeBrew(), makeBrew({ id: 'brew-2', tasteNotes: 'plain note', createdAt: 3000 })],
      [makeBean()],
    )
    for (let index = 0; index < csv.length; index += 1) {
      expect(csv.charCodeAt(index)).toBeLessThan(128)
    }
  })

  it('is deterministic', () => {
    const brews = [makeBrew({ id: 'brew-1', createdAt: 2000 }), makeBrew({ id: 'brew-2', createdAt: 1000 })]
    const beans = [makeBean()]
    expect(generateBrewsCsv(brews, beans)).toBe(generateBrewsCsv(brews, beans))
  })
})
