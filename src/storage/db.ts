import Dexie, { type EntityTable } from 'dexie'
import type { Bean, Brew, Settings } from './types'

export type TareDatabase = Dexie & {
  beans: EntityTable<Bean, 'id'>
  brews: EntityTable<Brew, 'id'>
  settings: EntityTable<Settings, 'id'>
}

export const DATABASE_NAME = 'tare'

export function createDatabase(name: string = DATABASE_NAME): TareDatabase {
  const database = new Dexie(name) as TareDatabase

  database.version(1).stores({
    beans: 'id, roaster, name, createdAt',
    brews: 'id, beanId, method, rating, createdAt, [beanId+createdAt]',
    settings: 'id',
  })

  return database
}

export const db = createDatabase()
