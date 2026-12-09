import { describe, expect, it } from 'vitest'
import { isPaystackCheckoutEnabled, paystackMode } from './lib/paymentConfig'

describe('Paystack checkout configuration', () => {
  it('only enables checkout for an explicit mode and enabled flag', () => {
    expect(isPaystackCheckoutEnabled('true', 'test')).toBe(true)
    expect(isPaystackCheckoutEnabled('true', 'live')).toBe(true)
    expect(isPaystackCheckoutEnabled('false', 'live')).toBe(false)
    expect(isPaystackCheckoutEnabled('true', undefined)).toBe(false)
    expect(isPaystackCheckoutEnabled('true', 'production')).toBe(false)
    expect(isPaystackCheckoutEnabled(undefined, 'test')).toBe(false)
  })

  it('treats anything that is not live as test for labelling', () => {
    expect(paystackMode('live')).toBe('live')
    expect(paystackMode('test')).toBe('test')
    expect(paystackMode(undefined)).toBe('test')
  })
})
