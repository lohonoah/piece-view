import { ArrowRight, ShieldCheck, Trash2, Truck } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { getUnavailableCartItems } from '../commerce'
import { formatNaira, SHIPPING_FEE_NGN, STORE_CLAIMS } from '../lib/storeConfig'
import type { CartItem } from '../types'
import { getCartItemKey, getWigCustomizationUnitPrice } from '../wigCustomization'
import { PURCHASE_LIMIT } from './cartActions'
import { navigate } from './routing'

type CartPageProps = {
  cart: CartItem[]
  setCart: (items: CartItem[]) => void
  products: CatalogProduct[]
  allProducts: CatalogProduct[]
  catalogLoading: boolean
  signedIn: boolean
  setNotice: (message: string) => void
}

export function CartPage({
  cart,
  setCart,
  products,
  allProducts,
  catalogLoading,
  signedIn,
  setNotice,
}: CartPageProps) {
  const unavailable = catalogLoading ? [] : getUnavailableCartItems(cart, allProducts)
  const itemCount = cart.reduce((total, item) => total + (item.quantity || 1), 0)

  const unitPriceFor = (item: CartItem) => {
    const product = products.find(row => row.name === item.name)
    return getWigCustomizationUnitPrice(product?.price ?? item.price ?? 0, item.customOptions)
  }

  const subtotal = cart.reduce(
    (total, item) => total + unitPriceFor(item) * (item.quantity || 1),
    0,
  )
  const total = subtotal + (cart.length ? SHIPPING_FEE_NGN : 0)

  const persist = (next: CartItem[]) => {
    setCart(next)
    localStorage.setItem('pieceview_cart', JSON.stringify(next))
  }

  const changeQuantity = (item: CartItem, delta: number) => {
    const key = getCartItemKey(item)
    const product = products.find(row => row.name === item.name)
    const stock = Math.min(product?.stock_quantity ?? item.stock_quantity ?? 0, PURCHASE_LIMIT)
    const keyedTotal = cart
      .filter(row => getCartItemKey(row) !== key)
      .filter(row => row.name === item.name)
      .reduce((sum, row) => sum + (row.quantity || 1), 0)

    if (delta > 0) {
      if (stock <= 0) {
        setNotice('That piece is out of stock')
        return
      }
      if (keyedTotal + (item.quantity || 1) >= stock) {
        setNotice('You have reached the purchase limit for this piece')
        return
      }
    }

    const nextQuantity = Math.max(1, (item.quantity || 1) + delta)
    persist(
      cart.map(row =>
        getCartItemKey(row) === key ? { ...row, quantity: nextQuantity } : row,
      ),
    )
  }

  const remove = (item: CartItem) => {
    persist(cart.filter(row => getCartItemKey(row) !== getCartItemKey(item)))
    setNotice(`${item.name} removed from your bag`)
  }

  return (
    <section className="sf-cart" aria-labelledby="bag-title">
      <header className="sf-cart__head">
        <div>
          <p className="sf-kicker">Your bag</p>
          <h1 id="bag-title">The pieces you chose</h1>
        </div>
        <span>
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </header>

      {!cart.length ? (
        <div className="sf-empty">
          <h2>Your bag is waiting</h2>
          <p>
            Nothing here yet. Browse the collection and save the pieces that feel like you — we
            will keep them for you.
          </p>
          <button type="button" className="btn" onClick={() => navigate('#/shop')}>
            Explore the collection <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="sf-cart__layout">
          <div>
            {unavailable.length > 0 && (
              <p className="sf-warn" role="alert">
                Some pieces in your bag are no longer available in the quantity requested. Adjust
                or remove them before checkout.
              </p>
            )}

            <div className="sf-lines">
              {cart.map(item => {
                const key = getCartItemKey(item)
                const product = products.find(row => row.name === item.name)
                const image = item.image || product?.image
                const unitPrice = unitPriceFor(item)
                const options = item.customOptions
                  ? `${item.customOptions.capSize} cap · ${item.customOptions.density} density · ${item.customOptions.laceType}`
                  : [item.type, item.texture, item.length].filter(Boolean).join(' · ')

                return (
                  <article className="sf-line" key={key}>
                    {image ? (
                      <img className="sf-line__img" src={image} alt={item.name} loading="lazy" decoding="async" />
                    ) : (
                      <div className="sf-line__img" aria-hidden="true" />
                    )}

                    <div className="sf-line__info">
                      <h3>
                        <button
                          type="button"
                          className="btn btn--quiet"
                          onClick={() =>
                            navigate(
                              '#/shop/product/' +
                                (product?.id ?? encodeURIComponent(item.name)),
                            )
                          }
                        >
                          {item.name}
                        </button>
                      </h3>
                      {options && <small>{options}</small>}
                      <small>Unit price {formatNaira(unitPrice)}</small>
                    </div>

                    <div className="sf-line__side">
                      <strong className="sf-line__price">
                        {formatNaira(unitPrice * (item.quantity || 1))}
                      </strong>
                      <div className="sf-qty sf-qty--sm">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() => changeQuantity(item, -1)}
                          disabled={(item.quantity || 1) <= 1}
                        >
                          −
                        </button>
                        <span>{item.quantity || 1}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => changeQuantity(item, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="sf-link"
                        onClick={() => remove(item)}
                        aria-label={`Remove ${item.name} from your bag`}
                      >
                        <Trash2 size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                        Remove
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="sf-static__actions">
              <button type="button" className="btn btn--ghost" onClick={() => navigate('#/shop')}>
                Continue shopping
              </button>
            </div>
          </div>

          <aside className="sf-summary" aria-label="Order summary">
            <h2>Summary</h2>
            <div className="sf-summary__row">
              <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
              <strong>{formatNaira(subtotal)}</strong>
            </div>
            <div className="sf-summary__row">
              <span>Delivery</span>
              <strong>{formatNaira(SHIPPING_FEE_NGN)}</strong>
            </div>
            <div className="sf-summary__total">
              <span>Total</span>
              <strong>{formatNaira(total)}</strong>
            </div>

            <button
              type="button"
              className="btn btn--block"
              onClick={() => navigate('#/checkout')}
              disabled={unavailable.length > 0}
            >
              {signedIn ? 'Continue to checkout' : 'Sign in to checkout'}
              <ArrowRight size={15} />
            </button>

            {unavailable.length > 0 && (
              <p className="sf-summary__note" role="status">
                Checkout stays locked until every piece in your bag is available in the quantity
                you asked for.
              </p>
            )}

            <p className="sf-summary__note">
              <Truck size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Lagos dispatch in {STORE_CLAIMS.dispatchWindow}. Nationwide delivery in 2–5 working
              days after payment clears.
            </p>
            <p className="sf-summary__note">
              <ShieldCheck size={12} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Pay by bank transfer, card via Paystack, or on delivery in Lagos. Your bag is saved
              while you sign in.
            </p>
          </aside>
        </div>
      )}
    </section>
  )
}
