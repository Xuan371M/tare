import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createDatabase, type TareDatabase } from './db'
import {
  addBean,
  addBrew,
  deleteBean,
  deleteBrew,
  getBean,
  getBrew,
  getSettings,
  listBeans,
  listBrews,
  listBrewsByBean,
  listRecentBrews,
  updateBean,
  updateBrew,
  updateSettings,
} from './repository'
import { DEFAULT_SETTINGS, SETTINGS_ID, type Bean, type Brew } from './types'

let database: TareDatabase
let counter = 0

function makeBean(overrides: Partial<Bean> = {}): Bean {
  return {
    id: 'bean-1',
    roaster: 'Onyx',
    name: 'Geometry',
    origin: 'Ethiopia',
    process: 'Washed',
    roastLevel: 'Light',
    roastDate: '2026-06-01',
    notes: 'floral',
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

beforeEach(async () => {
  counter += 1
  database = createDatabase(`tare-test-${counter}`)
  await database.open()
})

afterEach(async () => {
  database.close()
  await database.delete()
})

describe('schema', () => {
  it('opens at version 1 with three tables', () => {
    expect(database.verno).toBe(1)
    expect(database.tables.map((table) => table.name).sort()).toEqual(['beans', 'brews', 'settings'])
  })
})

describe('bean crud', () => {
  it('adds and reads back a bean', async () => {
    await addBean(makeBean(), database)

    const stored = await getBean('bean-1', database)
    expect(stored).toBeDefined()
    expect(stored?.roaster).toBe('Onyx')
    expect(stored?.name).toBe('Geometry')
    expect(stored?.origin).toBe('Ethiopia')
  })

  it('updates a bean', async () => {
    await addBean(makeBean(), database)
    await updateBean('bean-1', { name: 'New Geometry', notes: 'jammy' }, database)

    const stored = await getBean('bean-1', database)
    expect(stored?.name).toBe('New Geometry')
    expect(stored?.notes).toBe('jammy')
    expect(stored?.roaster).toBe('Onyx')
  })

  it('lists beans newest first', async () => {
    await addBean(makeBean({ id: 'bean-1', createdAt: 1000 }), database)
    await addBean(makeBean({ id: 'bean-2', createdAt: 3000 }), database)
    await addBean(makeBean({ id: 'bean-3', createdAt: 2000 }), database)

    const beans = await listBeans(database)
    expect(beans.map((bean) => bean.id)).toEqual(['bean-2', 'bean-3', 'bean-1'])
  })

  it('deletes a bean and cascades its brews', async () => {
    await addBean(makeBean({ id: 'bean-1' }), database)
    await addBrew(makeBrew({ id: 'brew-1', beanId: 'bean-1' }), database)
    await addBrew(makeBrew({ id: 'brew-2', beanId: 'bean-1' }), database)

    await deleteBean('bean-1', database)

    expect(await getBean('bean-1', database)).toBeUndefined()
    expect(await listBrewsByBean('bean-1', database)).toHaveLength(0)
  })
})

describe('brew crud', () => {
  it('adds and reads back a brew', async () => {
    await addBrew(makeBrew(), database)

    const stored = await getBrew('brew-1', database)
    expect(stored).toBeDefined()
    expect(stored?.method).toBe('V60')
    expect(stored?.doseG).toBe(15)
    expect(stored?.yieldG).toBe(240)
    expect(stored?.tags).toEqual(['morning'])
  })

  it('updates a brew', async () => {
    await addBrew(makeBrew(), database)
    await updateBrew('brew-1', { rating: 5, tasteNotes: 'syrupy' }, database)

    const stored = await getBrew('brew-1', database)
    expect(stored?.rating).toBe(5)
    expect(stored?.tasteNotes).toBe('syrupy')
  })

  it('deletes a single brew', async () => {
    await addBrew(makeBrew({ id: 'brew-1' }), database)
    await deleteBrew('brew-1', database)
    expect(await getBrew('brew-1', database)).toBeUndefined()
  })

  it('lists brews by bean newest first', async () => {
    await addBrew(makeBrew({ id: 'brew-1', beanId: 'bean-a', createdAt: 1000 }), database)
    await addBrew(makeBrew({ id: 'brew-2', beanId: 'bean-a', createdAt: 3000 }), database)
    await addBrew(makeBrew({ id: 'brew-3', beanId: 'bean-b', createdAt: 2000 }), database)

    const forA = await listBrewsByBean('bean-a', database)
    expect(forA.map((brew) => brew.id)).toEqual(['brew-2', 'brew-1'])

    const forB = await listBrewsByBean('bean-b', database)
    expect(forB.map((brew) => brew.id)).toEqual(['brew-3'])
  })

  it('lists all brews newest first', async () => {
    await addBrew(makeBrew({ id: 'brew-1', createdAt: 1000 }), database)
    await addBrew(makeBrew({ id: 'brew-2', createdAt: 2000 }), database)

    const brews = await listBrews(database)
    expect(brews.map((brew) => brew.id)).toEqual(['brew-2', 'brew-1'])
  })

  it('lists recent brews up to a limit', async () => {
    await addBrew(makeBrew({ id: 'brew-1', createdAt: 1000 }), database)
    await addBrew(makeBrew({ id: 'brew-2', createdAt: 2000 }), database)
    await addBrew(makeBrew({ id: 'brew-3', createdAt: 3000 }), database)

    const recent = await listRecentBrews(2, database)
    expect(recent.map((brew) => brew.id)).toEqual(['brew-3', 'brew-2'])

    expect(await listRecentBrews(0, database)).toHaveLength(0)
  })
})

describe('settings', () => {
  it('returns defaults when no row exists', async () => {
    const settings = await getSettings(database)
    expect(settings).toEqual(DEFAULT_SETTINGS)
  })

  it('merges and persists partial updates', async () => {
    await updateSettings({ unlocked: true, defaultMethod: 'Espresso' }, database)

    const settings = await getSettings(database)
    expect(settings.unlocked).toBe(true)
    expect(settings.defaultMethod).toBe('Espresso')
    expect(settings.id).toBe(SETTINGS_ID)

    await updateSettings({ use24h: false }, database)
    const updated = await getSettings(database)
    expect(updated.use24h).toBe(false)
    expect(updated.unlocked).toBe(true)
  })
})
