import { db, type TareDatabase } from './db'

export async function countBeans(database?: TareDatabase): Promise<number> {
  const target = database ?? db
  return target.beans.count()
}

export async function countBrews(database?: TareDatabase): Promise<number> {
  const target = database ?? db
  return target.brews.count()
}
