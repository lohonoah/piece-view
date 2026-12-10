import { ArrowRight } from 'lucide-react'
import type { CatalogProduct } from '../catalog'
import { HairGuideSection } from './HairGuideSection'
import { ProductCard, ProductSkeletons } from './ProductCard'
import { navigate, scrollToSection } from './routing'

type LandingPageProps = {
  catalogProducts: CatalogProduct[]
  catalogLoading: boolean
  catalogError: string
  catalogConfigured: boolean
  retryCatalog: () => void
  wishlist: string[]
  onAdd: (product: CatalogProduct) => void
  onSave: (product: CatalogProduct) => void
}

const marquee = [
  'Human hair, verified per listing',
  'Lagos dispatch in 24–48 hours',
  '7-day returns on unworn pieces',
  'Pay on delivery in Lagos',
  'Bank transfer, card or Paystack',
  'Fitted in our Lagos studio',
]

export function LandingPage({
  catalogProducts,
  catalogLoading,
  catalogError,
  catalogConfigured,
  retryCatalog,
  wishlist,
  onAdd,
  onSave,
}: LandingPageProps) {
  const activeProducts = catalogProducts.filter(product => product.active !== false)
  const featured = activeProducts.slice(0, 8)
  const heroProduct = activeProducts[0]
  const heroImage = heroProduct?.image || '/hair/hd-lace.jpg'

  return (
    <>
        <section className="sf-hero">
          <div className="sf-hero__inner">
            <div className="sf-hero__index">
              <span>
                <b>No. 01</b> The atelier edit
              </span>
              <span>
                Lagos studio <i aria-hidden="true" /> Human hair, verified
              </span>
            </div>

            <div className="sf-hero__copy">
              <p className="pv-eyebrow">The new hair standard</p>
              <h1 className="sf-hero__title">
                Beautifully made.
                <em>Unmistakably yours.</em>
              </h1>
              <p className="sf-hero__lede">
                Premium wigs and extensions chosen for movement, texture and a natural finish —
                pieces that become part of your rhythm, not the centre of it.
              </p>
              <div className="sf-hero__actions">
                <button type="button" className="btn" onClick={() => navigate('#/shop')}>
                  Explore the collection <ArrowRight size={16} />
                </button>
                <button type="button" className="btn btn--quiet" onClick={() => scrollToSection('hair-guide')}>
                  Find your texture
                </button>
              </div>

              <div className="sf-hero__meta">
                <div>
                  <strong>24–48 hr</strong>
                  <span>Lagos dispatch</span>
                </div>
                <div>
                  <strong>7 days</strong>
                  <span>Returns on unworn pieces</span>
                </div>
                <div>
                  <strong>Pay later</strong>
                  <span>On delivery in Lagos</span>
                </div>
              </div>
            </div>

            <figure className="sf-hero__figure">
              <div className="sf-hero__frame">
                <img
                  src={heroImage}
                  alt={heroProduct ? `Piece View ${heroProduct.name}` : 'Piece View signature lace wig'}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <span className="sf-hero__badge">Signature lace</span>
              <span className="sf-hero__edge" aria-hidden="true">The signature edit</span>

              {heroProduct && (
                <div className="sf-hero__card">
                  <span>{heroProduct.tag || 'Featured piece'}</span>
                  <strong>{heroProduct.name}</strong>
                  <p>From &#8358;{heroProduct.price.toLocaleString('en-NG')}</p>
                  <button
                    type="button"
                    onClick={() => navigate('#/shop/product/' + (heroProduct.id ?? encodeURIComponent(heroProduct.name)))}
                  >
                    View piece
                  </button>
                </div>
              )}
            </figure>
          </div>
        </section>

        <div className="sf-marquee" aria-hidden="true">
          <div className="sf-marquee__track">
            {[0, 1].map(pass => (
              <div className="sf-marquee__set" key={pass}>
                {marquee.map(line => (
                  <span key={line}>{line}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="sf-section" id="collection" aria-labelledby="collection-title">
          <div className="sf-section__head">
            <div>
              <p className="sf-kicker">
                <span>01</span> Shop the edit
              </p>
              <h2 id="collection-title">Made to be noticed</h2>
            </div>
            <button type="button" onClick={() => navigate('#/shop')}>
              View all pieces <ArrowRight size={14} />
            </button>
          </div>

          {catalogLoading ? (
            <>
              <ProductSkeletons />
              <p className="sr-only" role="status">
                Loading the collection…
              </p>
            </>
          ) : catalogError ? (
            <div className="sf-empty" role="alert">
              <h2>{catalogConfigured ? 'The collection is taking a moment' : 'The catalogue is not configured yet'}</h2>
              <p>
                {catalogConfigured
                  ? 'We could not load products just now. Check your connection and try again.'
                  : 'Add your Supabase environment variables to load live products.'}
              </p>
              {catalogConfigured && (
                <button type="button" className="btn btn--ghost" onClick={retryCatalog}>
                  Try again
                </button>
              )}
            </div>
          ) : featured.length ? (
            <div className="sf-grid">
              {featured.map(product => (
                <ProductCard
                  key={product.id || product.name}
                  product={product}
                  saved={wishlist.includes(product.name)}
                  onOpen={() =>
                    navigate('#/shop/product/' + (product.id ?? encodeURIComponent(product.name)))
                  }
                  onSave={() => onSave(product)}
                  onAdd={() => onAdd(product)}
                />
              ))}
            </div>
          ) : (
            <div className="sf-empty">
              <h2>New pieces are on the way</h2>
              <p>The collection is being prepared. Check back shortly or join the letter for first access.</p>
            </div>
          )}
        </section>

        <section className="sf-section sf-section--plum" id="story" aria-labelledby="story-title">
          <div className="sf-story">
            <div>
              <p className="sf-kicker" style={{ marginBottom: 'var(--sp-4)' }}>
                <span>02</span> Our promise
              </p>
              <h2 id="story-title">
                Luxury that feels
                <br />
                <em>like you.</em>
              </h2>
              <figure className="sf-quote" style={{ marginTop: 'var(--sp-5)' }}>
                <blockquote>
                  “A great piece should disappear into your day — the movement, the hairline, the
                  weight of it.”
                </blockquote>
                <figcaption>Piece View studio, Lagos</figcaption>
              </figure>
            </div>

            <div className="sf-story__copy">
              <p>
                Every Piece View style is selected for movement, texture and a seamless finish. We
                check density, hairline and cap construction before a piece reaches the collection,
                so what arrives is what you saw.
              </p>
              <div className="sf-story__list">
                <div>
                  <strong>Selection</strong>
                  <span>Each listing states the exact texture, length and shade</span>
                </div>
                <div>
                  <strong>Dispatch</strong>
                  <span>Lagos within 24–48 hours, nationwide in 2–5 working days</span>
                </div>
                <div>
                  <strong>Fit</strong>
                  <span>Cap size, density and lace chosen before you check out</span>
                </div>
                <div>
                  <strong>Aftercare</strong>
                  <span>Care notes with every piece, plus a 7-day return window</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <HairGuideSection />

        <section className="sf-section sf-section--tight" aria-labelledby="cta-title">
          <div className="sf-section__head" style={{ borderBottom: 0, paddingBottom: 0, marginBottom: 0 }}>
            <div>
              <p className="sf-kicker">
                <span>05</span> Personal styling
              </p>
              <h2 id="cta-title">Not sure which piece is yours?</h2>
              <p>
                Tell us your texture, length and how you wear your hair. We will shortlist two or
                three pieces and talk through fit before you buy.
              </p>
            </div>
            <button type="button" onClick={() => navigate('#/support')}>
              Talk to the studio <ArrowRight size={14} />
            </button>
          </div>
        </section>
      </>
  )
}
