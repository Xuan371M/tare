import { db, type TareDatabase } from './db'
import { DEFAULT_SETTINGS, SETTINGS_ID, type Bean, type Brew, type Settings } from './types'

function activeDatabase(database?: TareDatabase): TareDatabase {
  return database ?? db
}

function byCreatedAtDescending<T extends { createdAt: number; id: string }>(left: T, right: T): number {
  if (left.createdAt !== right.createdAt) {
    return right.createdAt - left.createdAt
  }

  return left.id < right.id ? 1 : left.id > right.id ? -1 : 0
}

export async function addBean(bean: Bean, database?: TareDatabase): Promise<Bean> {
  const target = activeDatabase(database)
  await target.beans.put({ ...bean })
  return bean
}

export async function updateBean(
  id: string,
  partial: Partial<Omit<Bean, 'id'>>,
  database?: TareDatabase,
): Promise<void> {
  const target = activeDatabase(database)
  await target.beans.update(id, { ...partial })
}

export async function deleteBean(id: string, database?: TareDatabase): Promise<void> {
  const target = activeDatabase(database)

  await target.transaction('rw', target.beans, target.brews, async () => {
    await target.brews.where('beanId').equals(id).delete()
    await target.beans.delete(id)
  })
}

export async function getBean(id: string, database?: TareDatabase): Promise<Bean | undefined> {
  const target = activeDatabase(database)
  return target.beans.get(id)
}

export async function listBeans(database?: TareDatabase): Promise<Bean[]> {
  const target = activeDatabase(database)
  const all = await target.beans.toArray()
  return all.sort(byCreatedAtDescending)
}

export async function addBrew(brew: Brew, database?: TareDatabase): Promise<Brew> {
  const target = activeDatabase(database)
  await target.brews.put({ ...brew })
  return brew
}

export async function updateBrew(
  id: string,
  partial: Partial<Omit<Brew, 'id'>>,
  database?: TareDatabase,
): Promise<void> {
  const target = activeDatabase(database)
  await target.brews.update(id, { ...partial })
}

export async function deleteBrew(id: string, database?: TareDatabase): Promise<void> {
  const target = activeDatabase(database)
  await target.brews.delete(id)
}

export async function getBrew(id: string, database?: TareDatabase): Promise<Brew | undefined> {
  const target = activeDatabase(database)
  return target.brews.get(id)
}

export async function listBrews(database?: TareDatabase): Promise<Brew[]> {
  const target = activeDatabase(database)
  const all = await target.brews.toArray()
  return all.sort(byCreatedAtDescending)
}

export async function listBrewsByBean(beanId: string, database?: TareDatabase): Promise<Brew[]> {
  const target = activeDatabase(database)
  const all = await target.brews.where('beanId').equals(beanId).toArray()
  return all.sort(byCreatedAtDescending)
}

export async function listRecentBrews(limit: number, database?: TareDatabase): Promise<Brew[]> {
  const all = await listBrews(database)
  const safeLimit = Math.max(0, Math.floor(limit))
  return all.slice(0, safeLimit)
}

export async function getSettings(database?: TareDatabase): Promise<Settings> {
  const target = activeDatabase(database)
  const stored = await target.settings.get(SETTINGS_ID)

  if (stored === undefined) {
    return { ...DEFAULT_SETTINGS }
  }

  return { ...DEFAULT_SETTINGS, ...stored, id: SETTINGS_ID }
}

export async function updateSettings(
  partial: Partial<Omit<Settings, 'id'>>,
  database?: TareDatabase,
): Promise<Settings> {
  const target = activeDatabase(database)
  const current = await getSettings(target)
  const next: Settings = { ...current, ...partial, id: SETTINGS_ID }

  await target.settings.put(next)
  return next
}
