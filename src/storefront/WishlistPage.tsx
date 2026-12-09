import { Heart, Search } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { ProductCard } from './ProductCard'
import { navigate } from './routing'

type WishlistPageProps = {
  wishlist: string[]
  products: CatalogProduct[]
  onToggle: (product: CatalogProduct) => void
  onAdd: (product: CatalogProduct) => void
}

export function WishlistPage({ wishlist, products, onToggle, onAdd }: WishlistPageProps) {
  const saved = products.filter(product => wishlist.includes(product.name))
  const missing = wishlist.length - saved.length

  return (
    <section className="sf-cart" aria-labelledby="saved-title">
      <header className="sf-cart__head">
        <div>
          <p className="sf-kicker">Saved pieces</p>
          <h1 id="saved-title">Your wishlist</h1>
        </div>
        <span>
          {saved.length} {saved.length === 1 ? 'piece' : 'pieces'}
        </span>
      </header>

      {saved.length ? (
        <>
          <p className="sf-note" style={{ borderTop: 0, marginTop: 0 }}>
            Saved on this device. Sign in and your wishlist follows you to every screen.
          </p>
          <div className="sf-grid">
            {saved.map(product => (
              <ProductCard
                key={product.id || product.name}
                product={product}
                saved
                onOpen={() =>
                  navigate('#/shop/product/' + (product.id ?? encodeURIComponent(product.name)))
                }
                onSave={() => onToggle(product)}
                onAdd={() => onAdd(product)}
              />
            ))}
          </div>
          {missing > 0 && (
            <p className="sf-summary__note">
              {missing} saved {missing === 1 ? 'piece is' : 'pieces are'} no longer in the
              collection and {missing === 1 ? 'has' : 'have'} been left out of this view.
            </p>
          )}
        </>
      ) : (
        <div className="sf-empty">
          <Heart size={22} aria-hidden="true" />
          <h2>Nothing saved yet</h2>
          <p>
            Tap the heart on any piece to keep it here. Your wishlist is the shortlist you come
            back to when you are ready.
          </p>
          <button type="button" className="btn" onClick={() => navigate('#/shop')}>
            <Search size={15} /> Browse the collection
          </button>
        </div>
      )}
    </section>
  )
}
