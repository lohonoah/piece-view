import type { CatalogProduct } from '../catalog'

const SITE_NAME = 'Piece View'
const DEFAULT_DESCRIPTION =
  'Shop wigs and hair extensions at Piece View. Browse available styles and find your next look.'

type PageMeta = { title: string; description: string; image?: string }

function productMeta(product: CatalogProduct): PageMeta {
  const description =
    product.description?.trim() ||
    `${product.name} from Piece View${product.category ? ` — ${product.category}` : ''}. Delivered across Nigeria with secure payment and easy returns.`
  return {
    title: `${product.name} · ${SITE_NAME}`,
    description: description.slice(0, 160),
    image: product.image || undefined,
  }
}

/**
 * Ordered route table: the first matching prefix supplies the metadata. Kept as a
 * table so adding a page means adding a row, not another branch.
 */
const STATIC_ROUTES: Array<[string, PageMeta]> = [
  [
    '#/shop',
    {
      title: `Shop all pieces · ${SITE_NAME}`,
      description:
        'Every piece in the collection: ready-made human-hair wigs, closures, frontals, raw bundles, styling tools and haircare, delivered across Nigeria.',
    },
  ],
  ['#/cart', { title: `Your bag · ${SITE_NAME}`, description: 'Review the pieces in your bag before checkout.' }],
  ['#/wishlist', { title: `Saved pieces · ${SITE_NAME}`, description: 'The pieces you have saved at Piece View.' }],
  [
    '#/checkout',
    {
      title: `Checkout · ${SITE_NAME}`,
      description: 'Secure checkout with Paystack, bank transfer or pay on delivery in Lagos.',
    },
  ],
  ['#/payment/verify', { title: `Confirming payment · ${SITE_NAME}`, description: 'Confirming your Piece View payment.' }],
  ['#/support', { title: `Support · ${SITE_NAME}`, description: 'Reach the Piece View team for help with an order, a fit or a return.' }],
  ['#/shipping', { title: `Shipping · ${SITE_NAME}`, description: 'Delivery timelines and fees for Piece View orders across Nigeria.' }],
  ['#/returns', { title: `Returns · ${SITE_NAME}`, description: 'How returns and exchanges work at Piece View.' }],
  ['#/privacy', { title: `Privacy · ${SITE_NAME}`, description: 'How Piece View collects, uses and protects your information.' }],
]

/**
 * Titles and descriptions for the hash routes. The document shell is shared by
 * every route, so without this every tab, bookmark and share card would read the
 * same thing.
 */
export function pageMetaFor(hash: string, products: CatalogProduct[]): PageMeta {
  const route = hash || '#/'

  const productMatch = route.match(/^#\/shop\/product\/(.+)$/)
  if (productMatch) {
    const key = productMatch[1]
    const product = products.find(row => String(row.id) === key || encodeURIComponent(row.name) === key)
    if (product) return productMeta(product)
    return {
      title: `Piece not found · ${SITE_NAME}`,
      description: 'This listing is no longer part of the collection.',
    }
  }

  const staticRoute = STATIC_ROUTES.find(([prefix]) => route.startsWith(prefix))
  if (staticRoute) return staticRoute[1]

  if (route === '#' || route === '#/' || route.startsWith('#/home')) {
    return {
      title: `Premium wigs & hair extensions · ${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
    }
  }

  return {
    title: `Page not found · ${SITE_NAME}`,
    description: 'This address is not part of the Piece View store. Browse the collection instead.',
  }
}

/** Resolves a product image to an absolute URL so social crawlers can fetch it. */
function absoluteImage(image?: string): string | null {
  if (!image) return null
  try {
    return new URL(image, window.location.origin).href
  } catch {
    return null
  }
}

function setMeta(selector: string, value: string) {
  const tag = document.querySelector(selector)
  if (tag && tag.getAttribute('content') !== value) tag.setAttribute('content', value)
}

/** Writes the metadata tags in place; hash routing cannot do it server-side. */
export function applyPageMeta({ title, description, image }: PageMeta) {
  if (typeof document === 'undefined') return
  if (document.title !== title) document.title = title

  setMeta('meta[name="description"]', description)
  setMeta('meta[property="og:title"]', title)
  setMeta('meta[property="og:description"]', description)
  setMeta('meta[name="twitter:title"]', title)
  setMeta('meta[name="twitter:description"]', description)

  const absolute = absoluteImage(image)
  if (absolute) {
    setMeta('meta[property="og:image"]', absolute)
    setMeta('meta[name="twitter:image"]', absolute)
  }
}
