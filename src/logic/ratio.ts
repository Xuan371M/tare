export function ratio(doseG: number, yieldG: number): number {
  if (doseG <= 0) {
    return 0
  }

  return yieldG / doseG
}

export function formatRatio(doseG: number, yieldG: number): string {
  const value = ratio(doseG, yieldG)

  if (value <= 0) {
    return '1:0.0'
  }

  return `1:${value.toFixed(1)}`
}

export function yieldFromRatio(doseG: number, ratioValue: number): number {
  if (doseG <= 0 || ratioValue <= 0) {
    return 0
  }

  return doseG * ratioValue
}

export function doseFromYield(yieldG: number, ratioValue: number): number {
  if (yieldG <= 0 || ratioValue <= 0) {
    return 0
  }

  return yieldG / ratioValue
}
