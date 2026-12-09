import type { WigCustomOptions } from './types'

export const WIG_CAP_SIZES: Array<{ value: WigCustomOptions['capSize']; label: string }> = [
  { value: 'Small', label: 'Small (21" - 21.5")' },
  { value: 'Medium', label: 'Medium (21.5" - 22.5")' },
  { value: 'Large', label: 'Large (22.5" - 23.5")' },
]

export const WIG_DENSITIES: Array<{
  value: WigCustomOptions['density']
  label: string
  description: string
  additionalCost: number
}> = [
  { value: '150%', label: '150%', description: 'Natural Light', additionalCost: 0 },
  { value: '180%', label: '180%', description: 'Signature Fullness', additionalCost: 0 },
  { value: '210%', label: '210%', description: 'Ultra Glam', additionalCost: 15000 },
]

export const WIG_LACE_TYPES: WigCustomOptions['laceType'][] = [
  'Ultra HD Swiss Lace',
  'Medium Brown HD Lace',
]

export function supportsWigCustomization(product: { type?: string; category?: string }): boolean {
  const productType = product.type || ''
  const category = product.category || ''
  return (/wig/i.test(productType) || category.toLowerCase() === 'ready-made human-hair wigs')
    && !/synthetic/i.test(productType)
    && !/synthetic/i.test(category)
}

export function getWigCustomizationUnitPrice(
  basePrice: number,
  options?: WigCustomOptions,
): number {
  return basePrice + (options?.density === '210%' ? 15000 : 0)
}

export function getCartItemKey(item: {
  name: string
  cartKey?: string
  customOptions?: WigCustomOptions
}): string {
  if (item.cartKey) return item.cartKey
  const options = item.customOptions
  return options
    ? `${item.name}::${options.capSize}|${options.density}|${options.laceType}`
    : item.name
}
