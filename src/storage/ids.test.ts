import { describe, expect, it } from 'vitest'
import { beanId, brewId, slugify } from './ids'

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Has Bean')).toBe('has-bean')
  })

  it('strips punctuation and collapses separators', () => {
    expect(slugify('Ethiopia / Washed!!')).toBe('ethiopia-washed')
  })

  it('keeps digits', () => {
    expect(slugify('Lot 42')).toBe('lot-42')
  })

  it('returns empty string for symbol only input', () => {
    expect(slugify('***')).toBe('')
  })
})

describe('beanId and brewId', () => {
  it('prefixes bean ids', () => {
    expect(beanId(1700000000000).startsWith('bean-')).toBe(true)
  })

  it('prefixes brew ids', () => {
    expect(brewId(1700000000000).startsWith('brew-')).toBe(true)
  })

  it('encodes the timestamp in base 36', () => {
    const id = beanId(1000)
    expect(id.split('-')[1]).toBe((1000).toString(36))
  })

  it('produces unique ids for the same timestamp', () => {
    const first = brewId(1700000000000)
    const second = brewId(1700000000000)
    expect(first).not.toBe(second)
  })
})
