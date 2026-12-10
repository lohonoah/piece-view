import { lazy, Suspense, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { getWigCustomizationUnitPrice } from '../wigCustomization'
import type { CartItem } from '../types'
import { addToCart, toggleWishlistItem } from './cartActions'
import { CartPage } from './CartPage'
import { LandingPage } from './LandingPage'
import { ProductPage } from './ProductPage'
import { ShopPage } from './ShopPage'
import { SiteFooter } from './SiteFooter'
import { StaticPage } from './StaticPage'
import { StoreHeader } from './StoreHeader'
import { WishlistPage } from './WishlistPage'
import { navigate } from './routing'
import { applyPageMeta, pageMetaFor } from './pageMeta'

// Checkout is the heaviest customer screen and most visits never reach it, so it
// is fetched on the route instead of with the storefront shell.
const LazyCheckoutPage = lazy(() =>
  import('../CheckoutPage').then(module => ({ default: module.CheckoutPage })),
)
const LazyPaymentReturnPage = lazy(() =>
  import('../CheckoutPage').then(module => ({ default: module.PaymentReturnPage })),
)

type StoreUser = { name: string; email: string }

export type StoreRoutesProps = {
  hash: string
  cart: CartItem[]
  setCart: (items: CartItem[]) => void
  wishlist: string[]
  setWishlist: (items: string[]) => void
  setNotice: (message: string) => void
  notice: string
  setOrders: (orders: any[]) => void
  setNotifications: (updater: any) => void
  catalogProducts: CatalogProduct[]
  catalogLoading: boolean
  catalogError: string
  catalogConfigured: boolean
  retryCatalog: () => void
  signedIn: boolean
  currentUser: StoreUser | null
  authReady: boolean
  openAuth: (mode: 'login' | 'signup') => void
}

function StoreToast({ message, dismiss }: { message: string; dismiss: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(dismiss, 4200)
    return () => window.clearTimeout(timer)
  }, [message, dismiss])

  return (
    <div className="sf-toast" role="status">
      <span>{message}</span>
      <button type="button" onClick={dismiss} aria-label="Dismiss notification">
        <X size={14} />
      </button>
    </div>
  )
}

/** Reads a category from a #/shop?c=<category> deep link. */
function categoryFromHash(value: string): string | null {
  const match = value.match(/^#\/shop\?c=([^&]+)/)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

export function StoreRoutes({
  hash,
  cart,
  setCart,
  wishlist,
  setWishlist,
  setNotice,
  notice,
  setOrders,
  setNotifications,
  catalogProducts,
  catalogLoading,
  catalogError,
  catalogConfigured,
  retryCatalog,
  signedIn,
  currentUser,
  authReady,
  openAuth,
}: StoreRoutesProps) {
  const [category, setCategory] = useState(
    () => categoryFromHash(typeof window === 'undefined' ? '' : window.location.hash) ?? 'All',
  )
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')

  // Footer links, the account overview and campaign links can deep-link a category,
  // e.g. #/shop?c=Closures. Listen for the hash change rather than syncing the prop.
  useEffect(() => {
    const applyDeepLink = () => {
      const linked = categoryFromHash(window.location.hash)
      if (linked) setCategory(linked)
    }
    window.addEventListener('hashchange', applyDeepLink)
    return () => window.removeEventListener('hashchange', applyDeepLink)
  }, [])

  const activeProducts = catalogProducts.filter(product => product.active !== false)
  const { title: pageTitle, description: pageDescription, image: pageImage } = pageMetaFor(
    hash,
    activeProducts,
  )

  useEffect(() => {
    applyPageMeta({ title: pageTitle, description: pageDescription, image: pageImage })
  }, [pageTitle, pageDescription, pageImage])

  const cartCount = cart.reduce((total, item) => total + (item.quantity || 1), 0)
  const cartTotal = cart.reduce((total, item) => {
    const product = activeProducts.find(row => row.name === item.name)
    return (
      total +
      getWigCustomizationUnitPrice(product?.price ?? item.price ?? 0, item.customOptions) *
        (item.quantity || 1)
    )
  }, 0)

  const addItem = (item: CartItem) => {
    addToCart({
      cart,
      item,
      quantity: item.quantity || 1,
      customOptions: item.customOptions,
      setCart,
      setNotice,
    })
  }

  const addProduct = (product: CatalogProduct) => {
    addItem({ ...product, quantity: 1 })
  }

  const saveProduct = (product: CatalogProduct) => {
    toggleWishlistItem({ wishlist, name: product.name, setWishlist, setNotice })
  }

  const renderPage = () => {
    const productMatch = hash.match(/^#\/shop\/product\/(.+)$/)

    if (productMatch) {
      const key = productMatch[1]
      const product = activeProducts.find(
        row => String(row.id) === key || encodeURIComponent(row.name) === key,
      )

      if (catalogLoading) {
        return (
          <p className="sf-empty" role="status">
            Opening the piece…
          </p>
        )
      }

      if (!product) {
        return (
          <section className="sf-static">
            <header>
              <p className="pv-eyebrow">Piece View</p>
              <h1>That piece has moved</h1>
              <p>
                The listing you followed is no longer part of the collection. The rest of the edit
                is still here.
              </p>
            </header>
            <div className="sf-static__actions">
              <button type="button" className="btn" onClick={() => navigate('#/shop')}>
                Back to the collection
              </button>
            </div>
          </section>
        )
      }

      const related = activeProducts
        .filter(
          row =>
            row.name !== product.name &&
            (row.category === product.category || !product.category),
        )
        .slice(0, 4)

      return (
        <ProductPage
          product={product}
          related={related}
          saved={wishlist.includes(product.name)}
          wishlist={wishlist}
          onSave={saveProduct}
          onAdd={addItem}
        />
      )
    }

    if (hash.startsWith('#/shop')) {
      const query = search.trim().toLowerCase()
      const visible = activeProducts
        .filter(product => category === 'All' || product.category === category)
        .filter(product =>
          [product.name, product.type, product.texture, product.length, product.category]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(query),
        )
        .sort((left, right) => {
          if (sort === 'price-low') return left.price - right.price
          if (sort === 'price-high') return right.price - left.price
          if (sort === 'name') return left.name.localeCompare(right.name)
          return 0
        })

      return (
        <ShopPage
          products={visible}
          allProducts={activeProducts}
          loading={catalogLoading}
          error={catalogConfigured ? catalogError : 'The product catalog is not connected yet.'}
          wishlist={wishlist}
          category={category}
          search={search}
          sort={sort}
          onCategory={setCategory}
          onSearch={setSearch}
          onSort={setSort}
          onSave={saveProduct}
          onAdd={addProduct}
        />
      )
    }

    if (hash.startsWith('#/cart')) {
      return (
        <CartPage
          cart={cart}
          setCart={setCart}
          products={activeProducts}
          allProducts={catalogProducts}
          catalogLoading={catalogLoading}
          signedIn={signedIn}
          setNotice={setNotice}
        />
      )
    }

    if (hash.startsWith('#/wishlist')) {
      return (
        <WishlistPage
          wishlist={wishlist}
          products={activeProducts}
          onToggle={saveProduct}
          onAdd={addProduct}
        />
      )
    }

    if (hash.startsWith('#/payment/verify')) {
      return (
        <Suspense fallback={<p className="sf-empty" role="status">Confirming your payment…</p>}>
          <LazyPaymentReturnPage route={hash} setCart={setCart} />
        </Suspense>
      )
    }

    if (hash.startsWith('#/checkout')) {
      return (
        <Suspense fallback={<p className="sf-empty" role="status">Preparing checkout…</p>}>
          <LazyCheckoutPage
            cart={cart}
            cartTotal={cartTotal}
            setOrders={setOrders}
            setNotifications={setNotifications}
            signedIn={signedIn}
            openAuth={openAuth}
            setCart={setCart}
            setNotice={setNotice}
            catalogProducts={catalogProducts}
            catalogLoading={catalogLoading}
            currentUser={currentUser}
          />
        </Suspense>
      )
    }

    if (hash.startsWith('#/support')) return <StaticPage kind="support" />
    if (hash.startsWith('#/shipping')) return <StaticPage kind="shipping" />
    if (hash.startsWith('#/returns')) return <StaticPage kind="returns" />
    if (hash.startsWith('#/privacy')) return <StaticPage kind="privacy" />

    if (!hash || hash === '#' || hash === '#/' || hash.startsWith('#/home')) {
      return (
        <LandingPage
          catalogProducts={catalogProducts}
          catalogLoading={catalogLoading}
          catalogError={catalogError}
          catalogConfigured={catalogConfigured}
          retryCatalog={retryCatalog}
          wishlist={wishlist}
          onAdd={addProduct}
          onSave={saveProduct}
        />
      )
    }

    return (
      <section className="sf-static">
        <header>
          <p className="pv-eyebrow">Page not found</p>
          <h1>This page has wandered off</h1>
          <p>
            The address you followed is not part of the store. The collection is right where you
            left it.
          </p>
        </header>
        <div className="sf-static__actions">
          <button type="button" className="btn" onClick={() => navigate('#/shop')}>
            Browse the collection
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('#/')}>
            Back home
          </button>
        </div>
      </section>
    )
  }

  return (
    <div className="sf-store">
      {/* A hash link would be swallowed by the router, so this is a button that
          moves focus instead of navigating. */}
      <button
        type="button"
        className="sf-skip"
        onClick={() => document.getElementById('store-main')?.focus()}
      >
        Skip to content
      </button>
      <StoreHeader
        hash={hash}
        signedIn={signedIn}
        currentUser={currentUser}
        authReady={authReady}
        openAuth={openAuth}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
      />
      <main id="store-main" tabIndex={-1}>{renderPage()}</main>
      <SiteFooter />
      {notice && <StoreToast message={notice} dismiss={() => setNotice('')} />}
    </div>
  )
}
