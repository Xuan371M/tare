import { useCallback, useEffect, useState } from 'react'
import {
  addBean as addBeanRepo,
  addBrew as addBrewRepo,
  deleteBean as deleteBeanRepo,
  deleteBrew as deleteBrewRepo,
  getSettings,
  listBeans,
  listBrews,
  updateBean as updateBeanRepo,
  updateBrew as updateBrewRepo,
  updateSettings as updateSettingsRepo,
} from '../storage/repository'
import { beanId, brewId } from '../storage/ids'
import { DEFAULT_SETTINGS, type Bean, type Brew, type Settings } from '../storage/types'
import { canAddBean, canAddBrew } from '../purchase/entitlements'
import { requestPro, restorePro, type UnlockResult } from '../purchase/purchase'

export type NewBean = Omit<Bean, 'id' | 'createdAt'>
export type NewBrew = Omit<Brew, 'id' | 'createdAt'>

export type AppData = {
  ready: boolean
  settings: Settings
  beans: Bean[]
  brews: Brew[]
  unlocked: boolean
  canAddBrew: boolean
  canAddBean: boolean
  createBean: (input: NewBean) => Promise<Bean | undefined>
  editBean: (id: string, partial: Partial<NewBean>) => Promise<void>
  removeBean: (id: string) => Promise<void>
  createBrew: (input: NewBrew) => Promise<Brew | undefined>
  editBrew: (id: string, partial: Partial<NewBrew>) => Promise<void>
  removeBrew: (id: string) => Promise<void>
  updateUserSettings: (partial: Partial<Omit<Settings, 'id'>>) => Promise<void>
  unlockPro: () => Promise<UnlockResult>
  restorePurchase: () => Promise<UnlockResult>
}

export function useAppData(): AppData {
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS })
  const [beans, setBeans] = useState<Bean[]>([])
  const [brews, setBrews] = useState<Brew[]>([])

  useEffect(() => {
    let active = true

    Promise.all([getSettings(), listBeans(), listBrews()])
      .then(([loadedSettings, loadedBeans, loadedBrews]) => {
        if (!active) {
          return
        }

        setSettings(loadedSettings)
        setBeans(loadedBeans)
        setBrews(loadedBrews)
        setReady(true)
      })
      .catch(() => {
        if (!active) {
          return
        }

        setSettings({ ...DEFAULT_SETTINGS })
        setBeans([])
        setBrews([])
        setReady(true)
      })

    return () => {
      active = false
    }
  }, [])

  const refreshBeans = useCallback(() => {
    return listBeans()
      .then((loaded) => {
        setBeans(loaded)
      })
      .catch(() => {
        setBeans([])
      })
  }, [])

  const refreshBrews = useCallback(() => {
    return listBrews()
      .then((loaded) => {
        setBrews(loaded)
      })
      .catch(() => {
        setBrews([])
      })
  }, [])

  const createBean = useCallback(
    async (input: NewBean): Promise<Bean | undefined> => {
      if (!canAddBean(beans.length, settings.unlocked)) {
        return undefined
      }
      try {
        const createdAt = Date.now()
        const record: Bean = { ...input, id: beanId(createdAt), createdAt }
        await addBeanRepo(record)
        return record
      } catch {
        return undefined
      } finally {
        await refreshBeans()
      }
    },
    [beans.length, settings.unlocked, refreshBeans],
  )

  const editBean = useCallback(
    async (id: string, partial: Partial<NewBean>) => {
      try {
        await updateBeanRepo(id, partial)
      } catch {
        return
      } finally {
        await refreshBeans()
      }
    },
    [refreshBeans],
  )

  const removeBean = useCallback(
    async (id: string) => {
      try {
        await deleteBeanRepo(id)
      } catch {
        return
      } finally {
        await refreshBeans()
        await refreshBrews()
      }
    },
    [refreshBeans, refreshBrews],
  )

  const createBrew = useCallback(
    async (input: NewBrew): Promise<Brew | undefined> => {
      if (!canAddBrew(brews.length, settings.unlocked)) {
        return undefined
      }
      try {
        const createdAt = Date.now()
        const record: Brew = { ...input, id: brewId(createdAt), createdAt }
        await addBrewRepo(record)
        return record
      } catch {
        return undefined
      } finally {
        await refreshBrews()
      }
    },
    [brews.length, settings.unlocked, refreshBrews],
  )

  const editBrew = useCallback(
    async (id: string, partial: Partial<NewBrew>) => {
      try {
        await updateBrewRepo(id, partial)
      } catch {
        return
      } finally {
        await refreshBrews()
      }
    },
    [refreshBrews],
  )

  const removeBrew = useCallback(
    async (id: string) => {
      try {
        await deleteBrewRepo(id)
      } catch {
        return
      } finally {
        await refreshBrews()
      }
    },
    [refreshBrews],
  )

  const updateUserSettings = useCallback(async (partial: Partial<Omit<Settings, 'id'>>) => {
    try {
      const next = await updateSettingsRepo(partial)
      setSettings(next)
    } catch {
      return
    }
  }, [])

  const unlockPro = useCallback(async (): Promise<UnlockResult> => {
    const result = await requestPro()
    if (result === 'granted') {
      await updateUserSettings({ unlocked: true })
    }
    return result
  }, [updateUserSettings])

  const restorePurchase = useCallback(async (): Promise<UnlockResult> => {
    const result = await restorePro()
    if (result === 'granted') {
      await updateUserSettings({ unlocked: true })
    }
    return result
  }, [updateUserSettings])

  return {
    ready,
    settings,
    beans,
    brews,
    unlocked: settings.unlocked,
    canAddBrew: canAddBrew(brews.length, settings.unlocked),
    canAddBean: canAddBean(beans.length, settings.unlocked),
    createBean,
    editBean,
    removeBean,
    createBrew,
    editBrew,
    removeBrew,
    updateUserSettings,
    unlockPro,
    restorePurchase,
  }
}
