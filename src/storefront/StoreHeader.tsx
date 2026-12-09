import { useEffect, useState } from 'react'
import { Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { BrandMark } from '../BrandMark'
import { isLandingRoute, navigate, scrollToSection } from './routing'

type StoreUser = { name: string; email: string }

type StoreHeaderProps = {
  hash: string
  signedIn: boolean
  currentUser: StoreUser | null
  authReady: boolean
  openAuth: (mode: 'login' | 'signup') => void
  cartCount: number
  wishlistCount: number
}

const navigation: Array<{ label: string; match: string[]; go: () => void }> = [
  { label: 'Shop', match: ['#/shop', '#/wishlist', '#/cart'], go: () => navigate('#/shop') },
  {
    label: 'Hair guide',
    match: [],
    go: () => (isLandingRoute(window.location.hash) ? scrollToSection('hair-guide') : navigate('#/shop')),
  },
  {
    label: 'Our story',
    match: [],
    go: () => (isLandingRoute(window.location.hash) ? scrollToSection('story') : navigate('#/')),
  },
  { label: 'Shipping', match: ['#/shipping'], go: () => navigate('#/shipping') },
  { label: 'Support', match: ['#/support', '#/returns'], go: () => navigate('#/support') },
]

export function StoreHeader({
  hash,
  signedIn,
  currentUser,
  authReady,
  openAuth,
  cartCount,
  wishlistCount,
}: StoreHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isActive = (item: { match: string[] }) => item.match.some(prefix => hash.startsWith(prefix))

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const go = (action: () => void) => {
    setMenuOpen(false)
    action()
  }

  return (
    <>
      <header className="sf-header">
        <div className="sf-announce">
          <div className="sf-announce__inner">
            <span>Flat &#8358;2,500 delivery, nationwide</span>
            <i aria-hidden="true" />
            <span>7-day returns on unworn pieces</span>
            <i aria-hidden="true" />
            <span>Pay on delivery in Lagos</span>
          </div>
        </div>

        <div className="sf-headbar">
          <div className="sf-headbar__inner">
            <button
              type="button"
              className="sf-burger"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={20} />
            </button>

            <nav className="sf-nav" aria-label="Store navigation">
              {navigation.map(item => (
                <button
                  type="button"
                  key={item.label}
                  className={isActive(item) ? 'is-active' : undefined}
                  aria-current={isActive(item) ? 'page' : undefined}
                  onClick={() => go(item.go)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button type="button" className="sf-wordmark" onClick={() => navigate('#/')} aria-label="Piece View home">
              <BrandMark />
              <strong>Piece View</strong>
            </button>

            <div className="sf-actions">
              {!authReady ? (
                <span className="sf-account" role="status">
                  Checking...
                </span>
              ) : signedIn && currentUser ? (
                <button
                  type="button"
                  className="sf-account sf-account--in"
                  onClick={() => navigate('#/dashboard/overview')}
                  aria-label={`Signed in as ${currentUser.email || currentUser.name}`}
                >
                  <span className="sf-account__dot" aria-hidden="true" />
                  {currentUser.name?.split(' ')[0] || 'Account'}
                </button>
              ) : (
                <button type="button" className="sf-account" onClick={() => openAuth('login')}>
                  Sign in
                </button>
              )}

              <button
                type="button"
                className="sf-icon sf-icon--wish"
                onClick={() => navigate('#/wishlist')}
                aria-label={`Wishlist, ${wishlistCount} saved`}
              >
                <Heart size={18} />
                {wishlistCount > 0 && <span className="sf-badge">{wishlistCount}</span>}
              </button>

              <button
                type="button"
                className="sf-icon"
                onClick={() => navigate('#/cart')}
                aria-label={`Shopping bag, ${cartCount} items`}
              >
                <ShoppingBag size={18} />
                {cartCount > 0 && <span className="sf-badge">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <>
          <div className="sf-drawer-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className="sf-drawer" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="sf-drawer__head">
              <span>Piece View</span>
              <button type="button" className="sf-icon" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={19} />
              </button>
            </div>

            <div className="sf-drawer__links">
              {navigation.map((item, index) => (
                <button type="button" key={item.label} onClick={() => go(item.go)}>
                  <em>{String(index + 1).padStart(2, '0')}</em>
                  {item.label}
                </button>
              ))}
              <button type="button" onClick={() => go(() => navigate('#/wishlist'))}>
                <em>{String(navigation.length + 1).padStart(2, '0')}</em>
                Saved pieces
                {wishlistCount > 0 && <span className="sf-drawer__count">{wishlistCount}</span>}
              </button>
              <button type="button" onClick={() => go(() => navigate('#/cart'))}>
                <em>{String(navigation.length + 2).padStart(2, '0')}</em>
                Your bag
                {cartCount > 0 && <span className="sf-drawer__count">{cartCount}</span>}
              </button>
            </div>

            <div className="sf-drawer__foot">
              {signedIn && currentUser ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--block"
                  onClick={() => go(() => navigate('#/dashboard/overview'))}
                >
                  My account
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn--block"
                    onClick={() => go(() => openAuth('signup'))}
                  >
                    Create an account
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--block"
                    onClick={() => go(() => openAuth('login'))}
                  >
                    Sign in
                  </button>
                </>
              )}
              <p>Lagos studio · Monday to Saturday, 9am – 6pm</p>
            </div>
          </aside>
        </>
      )}
    </>
  )
}
