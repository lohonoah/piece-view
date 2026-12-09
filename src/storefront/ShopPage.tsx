import { Search } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { PRODUCT_CATEGORIES } from '../catalog'
import { CategoryIcon } from './categoryIcons'
import { ProductCard, ProductSkeletons } from './ProductCard'
import { navigate } from './routing'

type ShopPageProps = {
  products: CatalogProduct[]
  allProducts: CatalogProduct[]
  loading: boolean
  error: string
  wishlist: string[]
  category: string
  search: string
  sort: string
  onCategory: (category: string) => void
  onSearch: (value: string) => void
  onSort: (value: string) => void
  onSave: (product: CatalogProduct) => void
  onAdd: (product: CatalogProduct) => void
}

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price · low to high' },
  { value: 'price-high', label: 'Price · high to low' },
  { value: 'name', label: 'Name · A to Z' },
]

export function ShopPage({
  products,
  allProducts,
  loading,
  error,
  wishlist,
  category,
  search,
  sort,
  onCategory,
  onSearch,
  onSort,
  onSave,
  onAdd,
}: ShopPageProps) {
  const availableCategories = PRODUCT_CATEGORIES.filter(option =>
    allProducts.some(product => product.category === option),
  )

  return (
    <>
      <header className="sf-shop-head">
        <p className="sf-kicker">The Piece View edit</p>
        <h1>
          Premium wigs <em>&amp;</em> extensions
        </h1>
        <p className="sf-shop-head__lede">
          Human hair, selected for movement and finish. Every listing shows its exact texture,
          length and shade — so what arrives is what you saw.
        </p>
      </header>

      <div className="sf-toolbar">
        <div className="sf-chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={category === 'All' ? 'is-active' : ''}
            aria-pressed={category === 'All'}
            onClick={() => onCategory('All')}
          >
            <CategoryIcon name="All" />
            All pieces
          </button>
          {availableCategories.map(option => (
            <button
              type="button"
              key={option}
              className={category === option ? 'is-active' : ''}
              aria-pressed={category === option}
              onClick={() => onCategory(option)}
            >
              <CategoryIcon name={option} />
              {option}
            </button>
          ))}
        </div>

        <div className="sf-tools">
          <label className="sf-search">
            <Search size={15} />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={search}
              onChange={event => onSearch(event.target.value)}
              placeholder="Search styles, textures, lengths"
            />
          </label>
          <label className="sf-sort">
            <span>Sort</span>
            <select value={sort} onChange={event => onSort(event.target.value)} aria-label="Sort products">
              {sortOptions.map(option => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <span className="sf-count">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>
      </div>

      <section className="sf-section sf-section--flush-bottom" aria-label="Products">
        {loading ? (
          <>
            <ProductSkeletons count={8} />
            <p className="sr-only" role="status">
              Loading the collection…
            </p>
          </>
        ) : error ? (
          <div className="sf-empty" role="alert">
            <h2>We could not load the collection</h2>
            <p>{error}</p>
            <button type="button" className="btn btn--ghost" onClick={() => window.location.reload()}>
              Reload the page
            </button>
          </div>
        ) : products.length ? (
          <div className="sf-grid">
            {products.map(product => (
              <ProductCard
                key={product.id || product.name}
                product={product}
                saved={wishlist.includes(product.name)}
                onOpen={() => navigate('#/shop/product/' + (product.id ?? encodeURIComponent(product.name)))}
                onSave={() => onSave(product)}
                onAdd={() => onAdd(product)}
              />
            ))}
          </div>
        ) : (
          <div className="sf-empty">
            <h2>
              {category === 'All' ? 'Nothing matches that search' : `Nothing in ${category} yet`}
            </h2>
            <p>Try a shorter search term, or browse every piece in the collection.</p>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                onSearch('')
                onCategory('All')
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  )
}
