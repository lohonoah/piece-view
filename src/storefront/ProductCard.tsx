import { Heart, Plus } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { formatNaira } from '../lib/storeConfig'

type ProductCardProps = {
  product: CatalogProduct
  saved: boolean
  onOpen: () => void
  onSave: () => void
  onAdd: () => void
}

export function ProductCard({ product, saved, onOpen, onSave, onAdd }: ProductCardProps) {
  const inStock = (product.stock_quantity ?? 0) > 0
  const onSale = product.oldPrice > product.price
  const meta = [product.texture, product.length || product.type].filter(Boolean).join(' · ')

  return (
    <article className="sf-card">
      <div
        className="sf-card__media"
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onOpen()
          }
        }}
        aria-label={`View ${product.name}`}
      >
        <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
        {product.tag && <span className="sf-card__tag">{product.tag}</span>}
        <button
          type="button"
          className={`sf-card__wish${saved ? ' is-saved' : ''}`}
          onClick={event => {
            event.stopPropagation()
            onSave()
          }}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="sf-card__cta"
          disabled={!inStock}
          onClick={event => {
            event.stopPropagation()
            onAdd()
          }}
        >
          {inStock ? (
            <>
              <Plus size={13} /> Add to bag
            </>
          ) : (
            'Sold out'
          )}
        </button>
      </div>

      <div className="sf-card__body">
        <h3>
          <button type="button" className="sf-card__title" onClick={onOpen}>
            {product.name}
          </button>
        </h3>
        {meta && <p className="sf-card__meta">{meta}</p>}
        <div className="sf-card__foot">
          <span className="sf-price">
            {formatNaira(product.price)}
            {onSale && <del>{formatNaira(product.oldPrice)}</del>}
          </span>
          <span className={`sf-stock${inStock ? '' : ' is-out'}`}>
            {inStock ? 'In stock' : 'Sold out'}
          </span>
        </div>
      </div>
    </article>
  )
}

/** Quiet placeholders that hold the grid steady while the catalog loads. */
export function ProductSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="sf-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="sf-card sf-card--skeleton" key={index}>
          <div className="sf-card__media sf-shimmer" />
          <div className="sf-card__body">
            <span className="sf-skel sf-skel--title sf-shimmer" />
            <span className="sf-skel sf-skel--meta sf-shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}
