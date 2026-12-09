import { describe, expect, it } from 'vitest'
import { isPaystackTestModeEnabled } from './lib/paymentConfig'

describe('Paystack test-mode configuration', () => {
  it('only enables checkout when explicitly enabled in test mode', () => {
    expect(isPaystackTestModeEnabled('true', 'test')).toBe(true)
    expect(isPaystackTestModeEnabled('false', 'test')).toBe(false)
    expect(isPaystackTestModeEnabled('true', 'live')).toBe(false)
    expect(isPaystackTestModeEnabled(undefined, 'test')).toBe(false)
  })
})
