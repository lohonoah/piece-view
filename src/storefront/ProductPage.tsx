import { useState } from 'react'
import {
  ArrowLeft,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { getStoreSettings } from '../settings'
import { formatNaira, STORE_CLAIMS } from '../lib/storeConfig'
import { CategoryIcon } from './categoryIcons'
import type { CartItem, WigCustomOptions } from '../types'
import {
  getWigCustomizationUnitPrice,
  supportsWigCustomization,
  WIG_CAP_SIZES,
  WIG_DENSITIES,
  WIG_LACE_TYPES,
} from '../wigCustomization'
import { navigate } from './routing'
import { ProductCard } from './ProductCard'

type ProductPageProps = {
  product: CatalogProduct
  related: CatalogProduct[]
  saved: boolean
  wishlist: string[]
  onSave: (product: CatalogProduct) => void
  onAdd: (item: CartItem) => void
}

export function ProductPage({ product, related, saved, wishlist, onSave, onAdd }: ProductPageProps) {
  const [capSize, setCapSize] = useState<WigCustomOptions['capSize']>('Medium')
  const [density, setDensity] = useState<WigCustomOptions['density']>('180%')
  const [laceType, setLaceType] = useState<WigCustomOptions['laceType']>('Ultra HD Swiss Lace')
  const [quantity, setQuantity] = useState(1)

  const customizable = supportsWigCustomization(product)
  const customOptions: WigCustomOptions | undefined = customizable
    ? { capSize, density, laceType }
    : undefined
  const unitPrice = getWigCustomizationUnitPrice(product.price, customOptions)
  const stock = Math.min(product.stock_quantity ?? 0, 20)
  const inStock = stock > 0
  const onSale = product.oldPrice > product.price
  const densityExtra = WIG_DENSITIES.find(option => option.value === density)?.additionalCost ?? 0

  const whatsapp = getStoreSettings().whatsappNumber.replace(/[^0-9]/g, '') || '2348000000000'
  const whatsappMessage = encodeURIComponent(
    `Hello Piece View, I would like to order "${product.name}".\n` +
      (customOptions
        ? `Cap: ${capSize}\nDensity: ${density}\nLace: ${laceType}\n`
        : '') +
      `Quantity: ${quantity}\nTotal: ${formatNaira(unitPrice * quantity)}\n` +
      'Please confirm availability and dispatch.',
  )

  const addToBag = () => {
    if (!inStock) return
    onAdd({
      ...product,
      price: product.price,
      quantity: Math.min(quantity, stock),
      customOptions,
    })
  }

  return (
    <>
      <div className="sf-pdp">
        <button type="button" className="sf-pdp__back" onClick={() => navigate('#/shop')}>
          <ArrowLeft size={13} /> Back to the collection
        </button>

        <div className="sf-pdp__layout">
          <div className="sf-gallery">
            <div className="sf-gallery__main">
              <img src={product.image} alt={product.name} decoding="async" fetchPriority="high" />
              {product.tag && <span className="sf-gallery__tag">{product.tag}</span>}
            </div>
            <p className="sf-note" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
              Photographed in the Piece View studio. Colour can shift slightly between screens —
              message us for additional daylight photos of this exact piece.
            </p>
          </div>

          <div className="sf-buy">
            <p className="sf-buy__crumb">
              Piece View <span>/</span>{' '}
              <CategoryIcon name={product.category} size={12} />
              {product.category || 'Collection'}
            </p>
            <h1>{product.name}</h1>

            <div className="sf-buy__price">
              <strong>{formatNaira(unitPrice)}</strong>
              {onSale && <del>{formatNaira(product.oldPrice)}</del>}
              {onSale && <small>Save {formatNaira(product.oldPrice - product.price)}</small>}
            </div>

            <p className={`sf-stockline${inStock ? '' : ' is-out'}`}>
              {inStock ? `${stock} available · ready to dispatch` : 'Currently sold out'}
            </p>

            <p className="sf-buy__lede">
              {product.description ||
                [product.type, product.texture, product.length].filter(Boolean).join(' · ') ||
                'A carefully selected Piece View piece, chosen for a natural finish and effortless wear.'}
            </p>

            {customizable && (
              <div className="sf-options">
                <div>
                  <div className="sf-option__head">
                    <strong>Cap size</strong>
                    <span>{WIG_CAP_SIZES.find(option => option.value === capSize)?.label}</span>
                  </div>
                  <div className="sf-option__cards sf-option__cards--3">
                    {WIG_CAP_SIZES.map(option => (
                      <button
                        type="button"
                        key={option.value}
                        className={`sf-option${capSize === option.value ? ' is-active' : ''}`}
                        onClick={() => setCapSize(option.value)}
                        aria-pressed={capSize === option.value}
                      >
                        <strong>{option.value}</strong>
                        <small>{option.label.replace(/^[^(]*\(|\)$/g, '')}</small>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="sf-option__head">
                    <strong>Hair density</strong>
                    <span>
                      {density} · {WIG_DENSITIES.find(option => option.value === density)?.description}
                    </span>
                  </div>
                  <div className="sf-option__cards sf-option__cards--3">
                    {WIG_DENSITIES.map(option => (
                      <button
                        type="button"
                        key={option.value}
                        className={`sf-option${density === option.value ? ' is-active' : ''}`}
                        onClick={() => setDensity(option.value)}
                        aria-pressed={density === option.value}
                      >
                        <strong>{option.value}</strong>
                        <small>
                          {option.additionalCost > 0
                            ? `+${formatNaira(option.additionalCost)}`
                            : option.description}
                        </small>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="sf-option__head">
                    <strong>Lace specification</strong>
                    <span>{laceType}</span>
                  </div>
                  <div className="sf-option__cards sf-option__cards--2">
                    {WIG_LACE_TYPES.map(lace => (
                      <button
                        type="button"
                        key={lace}
                        className={`sf-option${laceType === lace ? ' is-active' : ''}`}
                        onClick={() => setLaceType(lace)}
                        aria-pressed={laceType === lace}
                      >
                        <strong>{lace.replace(' Lace', '')}</strong>
                        <small>Lace</small>
                      </button>
                    ))}
                  </div>
                </div>

                {densityExtra > 0 && (
                  <p className="sf-summary__note">
                    {density} density adds {formatNaira(densityExtra)} to the price shown above.
                  </p>
                )}
              </div>
            )}

            <div className="sf-buyform">
              <div className="sf-buyform__row">
                <div className="sf-qty">
                  <button
                    type="button"
                    onClick={() => setQuantity(value => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(value => Math.min(stock || 1, value + 1))}
                    disabled={!inStock || quantity >= stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button type="button" className="btn" onClick={addToBag} disabled={!inStock}>
                  {inStock ? `Add to bag · ${formatNaira(unitPrice * quantity)}` : 'Sold out'}
                </button>
              </div>

              <button
                type="button"
                className={`sf-save${saved ? ' is-on' : ''}`}
                onClick={() => onSave(product)}
                aria-pressed={saved}
              >
                <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved to wishlist' : 'Save to wishlist'}
              </button>

              <a
                className="sf-whatsapp"
                href={`https://wa.me/${whatsapp}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} /> Order or ask a question on WhatsApp
              </a>
            </div>

            <div className="sf-assure">
              <div>
                <Truck size={15} />
                <span>
                  <strong>Lagos dispatch in {STORE_CLAIMS.dispatchWindow}.</strong> Nationwide
                  delivery in 2–5 working days after payment is confirmed.
                </span>
              </div>
              <div>
                <RefreshCcw size={15} />
                <span>
                  <strong>{STORE_CLAIMS.returnWindow} return window</strong> on unworn, unaltered
                  pieces in original packaging.
                </span>
              </div>
              <div>
                <ShieldCheck size={15} />
                <span>
                  <strong>Pay your way.</strong> Bank transfer, card via Paystack, or pay on
                  delivery in Lagos.
                </span>
              </div>
              <div>
                <MapPin size={15} />
                <span>
                  <strong>Fitted in person.</strong> Cap size and density are confirmed before your
                  order leaves the studio.
                </span>
              </div>
            </div>

            <div className="sf-accordion">
              <details open>
                <summary>Details &amp; materials</summary>
                <div className="sf-accordion__body">
                  <ul>
                    {product.type && <li><span>Type: {product.type}</span></li>}
                    {product.texture && <li><span>Texture: {product.texture}</span></li>}
                    {product.length && <li><span>Length: {product.length}</span></li>}
                    {product.category && (
                      <li>
                        <span>
                          <CategoryIcon name={product.category} size={12} /> Collection:{' '}
                          {product.category}
                        </span>
                      </li>
                    )}
                    <li>
                      <span>Shipped from our Lagos studio, prepared and checked before dispatch.</span>
                    </li>
                  </ul>
                </div>
              </details>

              <details>
                <summary>Lace, cap &amp; density</summary>
                <div className="sf-accordion__body">
                  <ul>
                    {WIG_CAP_SIZES.map(option => (
                      <li key={option.value}>
                        <span>
                          {option.label} — measure around your hairline before ordering.
                        </span>
                      </li>
                    ))}
                    {WIG_DENSITIES.map(option => (
                      <li key={option.value}>
                        <span>
                          {option.value} density — {option.description}
                          {option.additionalCost > 0 ? ` (+${formatNaira(option.additionalCost)})` : ''}
                        </span>
                      </li>
                    ))}
                    <li>
                      <span>Lace options: {WIG_LACE_TYPES.join(' or ')}.</span>
                    </li>
                  </ul>
                </div>
              </details>

              <details>
                <summary>Dispatch, returns &amp; reviews</summary>
                <div className="sf-accordion__body">
                  <p>
                    Orders placed before noon are usually dispatched the same working day within
                    Lagos. Nationwide delivery takes 2–5 working days after payment is confirmed.
                  </p>
                  <p>
                    Unworn pieces can be returned within {STORE_CLAIMS.returnWindow} of delivery.
                    Cut or customised lace cannot be returned.
                  </p>
                  <p>
                    We publish reviews only from customers with a confirmed, delivered order — so
                    this piece will show reviews once verified buyers leave them.
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="sf-related" aria-labelledby="related-title">
          <div className="sf-section__head">
            <div>
              <p className="sf-kicker">You may also like</p>
              <h2 id="related-title">More from the edit</h2>
            </div>
            <button type="button" onClick={() => navigate('#/shop')}>
              View all pieces
            </button>
          </div>
          <div className="sf-grid">
            {related.map(item => (
              <ProductCard
                key={item.id || item.name}
                product={item}
                saved={wishlist.includes(item.name)}
                onOpen={() => navigate('#/shop/product/' + (item.id ?? encodeURIComponent(item.name)))}
                onSave={() => onSave(item)}
                onAdd={() =>
                  onAdd({ ...item, price: item.price, quantity: 1 })
                }
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
