import type { CatalogProduct } from '../catalog'

/**
 * The storefront is a hash-routed SPA: nothing can be rendered server-side, so a
 * cold visit shows skeletons until the Supabase request comes back. Keeping the
 * last successful catalogue in localStorage lets a returning visitor paint the
 * grid immediately and refresh it quietly behind them.
 *
 * Stock numbers are part of the cache, and they can be stale. That is safe: the
 * `place_order` RPC re-reads `stock_quantity` and rejects an oversold line, so the
 * cache only ever affects what is displayed.
 */
const CACHE_KEY = 'pieceview_catalog_cache_v1'
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7

type CachedCatalog = { savedAt: number; products: CatalogProduct[] }

function isProduct(value: unknown): value is CatalogProduct {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<CatalogProduct>
  return typeof row.name === 'string' && row.name.length > 0 && typeof row.price === 'number'
}

function read(): CachedCatalog | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedCatalog
    if (typeof parsed?.savedAt !== 'number' || !Array.isArray(parsed.products)) return null
    if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(CACHE_KEY)
      return null
    }
    return { savedAt: parsed.savedAt, products: parsed.products.filter(isProduct) }
  } catch {
    return null
  }
}

/** The last known catalogue, or null when the cache is empty, expired or unreadable. */
export function readCatalogCache(): CatalogProduct[] | null {
  const cached = read()
  return cached && cached.products.length ? cached.products : null
}

export function writeCatalogCache(products: CatalogProduct[]) {
  try {
    const payload: CachedCatalog = { savedAt: Date.now(), products }
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // A full or disabled localStorage only costs the fast path, never the page.
  }
}
