import { describe, expect, it } from 'vitest'
import type { CatalogProduct } from '../catalog'
import { pageMetaFor } from './pageMeta'

const product: CatalogProduct = {
  id: 7,
  name: 'Velvet Kinks',
  category: 'HD lace wigs',
  type: 'Wig',
  price: 240000,
  oldPrice: 260000,
  image: '/hair/velvet-kinks.jpg',
  tag: 'New',
}

describe('pageMetaFor', () => {
  it('describes a product route from the catalog entry', () => {
    const meta = pageMetaFor('#/shop/product/7', [product])
    expect(meta.title).toBe('Velvet Kinks · Piece View')
    expect(meta.description).toContain('Velvet Kinks from Piece View')
    expect(meta.image).toBe('/hair/velvet-kinks.jpg')
  })

  it('finds a product addressed by its encoded name', () => {
    const meta = pageMetaFor(`#/shop/product/${encodeURIComponent(product.name)}`, [product])
    expect(meta.title).toBe('Velvet Kinks · Piece View')
  })

  it('still answers when the product has left the collection', () => {
    const meta = pageMetaFor('#/shop/product/999', [product])
    expect(meta.title).toBe('Piece not found · Piece View')
  })

  it('gives each static route its own title', () => {
    const titles = ['#/shop', '#/cart', '#/wishlist', '#/checkout', '#/support', '#/shipping', '#/returns', '#/privacy'].map(
      hash => pageMetaFor(hash, []).title,
    )
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('treats the bare hash and the home route as the landing page', () => {
    for (const hash of ['', '#', '#/', '#/home']) {
      expect(pageMetaFor(hash, []).title).toBe('Premium wigs & hair extensions · Piece View')
    }
  })

  it('marks an unrecognised route as not found', () => {
    const meta = pageMetaFor('#/this-does-not-exist', [])
    expect(meta.title).toBe('Page not found · Piece View')
  })

  it('keeps descriptions inside a share-card friendly length', () => {
    const long = 'x'.repeat(400)
    const meta = pageMetaFor('#/shop/product/7', [{ ...product, description: long }])
    expect(meta.description).toHaveLength(160)
  })
})
