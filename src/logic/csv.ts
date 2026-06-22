import type { Bean, Brew } from '../storage/types'
import { formatClock, formatDate, methodLabel } from './format'
import { formatRatio } from './ratio'

const CSV_HEADER = 'bean,method,dose,yield,ratio,grind,temp,time,rating,taste,date'

const INJECTION_PREFIXES = ['=', '+', '-', '@', '\t', '\r']

function escapeField(value: string): string {
  const guarded =
    value.length > 0 && INJECTION_PREFIXES.includes(value[0]) ? `'${value}` : value

  if (
    guarded.includes(',') ||
    guarded.includes('"') ||
    guarded.includes('\n') ||
    guarded.includes('\r')
  ) {
    return `"${guarded.replace(/"/g, '""')}"`
  }

  return guarded
}

function numberField(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) {
    return ''
  }
  return `${value}`
}

export function generateBrewsCsv(brews: Brew[], beans: Bean[]): string {
  const beanNameById = new Map<string, string>()

  for (const bean of beans) {
    const name = `${bean.roaster} ${bean.name}`.trim()
    beanNameById.set(bean.id, name.length > 0 ? name : bean.id)
  }

  const sorted = [...brews].sort((left, right) => {
    if (left.createdAt !== right.createdAt) {
      return left.createdAt - right.createdAt
    }
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0
  })

  const lines = [CSV_HEADER]

  for (const brew of sorted) {
    const beanName = beanNameById.get(brew.beanId) ?? brew.beanId
    const time = brew.timeSec !== undefined ? formatClock(brew.timeSec) : ''

    const row = [
      escapeField(beanName),
      escapeField(methodLabel(brew.method)),
      escapeField(numberField(brew.doseG)),
      escapeField(numberField(brew.yieldG)),
      escapeField(formatRatio(brew.doseG, brew.yieldG)),
      escapeField(brew.grind ?? ''),
      escapeField(numberField(brew.waterTempC)),
      escapeField(time),
      escapeField(numberField(brew.rating)),
      escapeField(brew.tasteNotes ?? ''),
      escapeField(formatDate(brew.createdAt)),
    ].join(',')

    lines.push(row)
  }

  return lines.join('\n')
}
