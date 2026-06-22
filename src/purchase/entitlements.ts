export const PRO_PRODUCT_ID = 'tare_pro'

export const FREE_BREW_LIMIT = 15

export const FREE_BEAN_LIMIT = 5

export function canAddBrew(brewCount: number, unlocked: boolean): boolean {
  if (unlocked) {
    return true
  }
  return brewCount < FREE_BREW_LIMIT
}

export function canAddBean(beanCount: number, unlocked: boolean): boolean {
  if (unlocked) {
    return true
  }
  return beanCount < FREE_BEAN_LIMIT
}

export function remainingBrews(brewCount: number, unlocked: boolean): number | null {
  if (unlocked) {
    return null
  }
  const left = FREE_BREW_LIMIT - brewCount
  return left > 0 ? left : 0
}

export function remainingBeans(beanCount: number, unlocked: boolean): number | null {
  if (unlocked) {
    return null
  }
  const left = FREE_BEAN_LIMIT - beanCount
  return left > 0 ? left : 0
}

export function canExportData(unlocked: boolean): boolean {
  return unlocked
}
