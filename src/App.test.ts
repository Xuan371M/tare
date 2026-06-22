import { describe, expect, it } from 'vitest'
import App from './App'
import { APP_NAME, APP_TAGLINE } from './copy'
import { PRO_PRODUCT_ID } from './purchase/entitlements'

describe('Tare scaffold', () => {
  it('defines the launch copy', () => {
    expect(APP_NAME).toBe('Tare')
    expect(APP_TAGLINE).toBe('coffee brew journal')
  })

  it('defines the pro product id', () => {
    expect(PRO_PRODUCT_ID).toBe('tare_pro')
  })

  it('imports the app root', () => {
    expect(typeof App).toBe('function')
  })
})
