/**
 * Single source of truth for storefront commercial constants.
 * Changing delivery pricing here updates every cart and checkout surface.
 */

export const SHIPPING_FEE_NGN = 2500

export const NGN = '\u20a6'

export function formatNaira(amount: number): string {
  return `${NGN}${Math.round(amount).toLocaleString('en-NG')}`
}

export const STORE_CLAIMS = {
  dispatchWindow: '24–48 hours',
  returnWindow: '7 days',
  deliveryRegion: 'Lagos',
} as const
