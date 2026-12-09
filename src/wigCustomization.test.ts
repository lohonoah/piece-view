import { describe, expect, it } from 'vitest'
import {
  getCartItemKey,
  getWigCustomizationUnitPrice,
  supportsWigCustomization,
} from './wigCustomization'

describe('wig customization', () => {
  it('applies the 210% density surcharge to the base catalog price', () => {
    expect(getWigCustomizationUnitPrice(48500, {
      capSize: 'Medium',
      density: '210%',
      laceType: 'Ultra HD Swiss Lace',
    })).toBe(63500)
    expect(getWigCustomizationUnitPrice(48500, {
      capSize: 'Medium',
      density: '180%',
      laceType: 'Ultra HD Swiss Lace',
    })).toBe(48500)
  })

  it('only enables these options for non-synthetic wigs', () => {
    expect(supportsWigCustomization({ type: 'Kinky curly closure wig', category: 'Closures' })).toBe(true)
    expect(supportsWigCustomization({ type: 'Bone straight, 20 inches', category: 'Ready-made human-hair wigs' })).toBe(true)
    expect(supportsWigCustomization({ type: 'Synthetic wig', category: 'Synthetic wigs' })).toBe(false)
    expect(supportsWigCustomization({ type: 'Human hair frontal', category: 'Frontals' })).toBe(false)
  })

  it('keeps different option combinations in separate cart lines', () => {
    const first = { name: 'Silk Bob', customOptions: { capSize: 'Medium' as const, density: '180%' as const, laceType: 'Ultra HD Swiss Lace' as const } }
    const second = { ...first, customOptions: { ...first.customOptions, density: '210%' as const } }

    expect(getCartItemKey(first)).not.toBe(getCartItemKey(second))
    expect(getCartItemKey(first)).toBe(getCartItemKey({ ...first }))
  })
})
