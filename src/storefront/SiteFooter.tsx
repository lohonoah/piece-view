import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { BrandMark } from '../BrandMark'
import { supabase } from '../lib/supabase'
import { CategoryIcon } from './categoryIcons'
import { navigate, scrollToSection } from './routing'

const COPYRIGHT_YEAR = new Date().getFullYear()

const socials = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/pieceview',
    path: 'M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4 1 .4.4.7.8 1 1.4.1.4.3 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.8-.4 2.2-.3.6-.6 1-1 1.4-.4.4-.8.7-1.4 1-.4.1-1 .3-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.3-2.2-.4-.6-.3-1-.6-1.4-1-.4-.4-.7-.8-1-1.4-.1-.4-.3-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.8.4-2.2.3-.6.6-1 1-1.4.4-.4.8-.7 1.4-1 .4-.1 1-.3 2.2-.4C8.6 2.2 9 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.7.1-.9 0-1.3.2-1.6.3-.4.2-.7.4-1 .7-.3.3-.5.6-.7 1-.1.3-.3.7-.3 1.6-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c0 .9.2 1.3.3 1.6.2.4.4.7.7 1 .3.3.6.5 1 .7.3.1.7.3 1.6.3 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c.9 0 1.3-.2 1.6-.3.4-.2.7-.4 1-.7.3-.3.5-.6.7-1 .1-.3.3-.7.3-1.6.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c0-.9-.2-1.3-.3-1.6-.2-.4-.4-.7-.7-1-.3-.3-.6-.5-1-.7-.3-.1-.7-.3-1.6-.3-1.2-.1-1.6-.1-4.7-.1zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8zm0 8.1a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm6.2-8.3a1.1 1.1 0 1 1-2.3 0 1.1 1.1 0 0 1 2.3 0z',
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@pieceview',
    path: 'M16.6 5.8A5.6 5.6 0 0 1 15.1 2h-2.9v12.6a2.4 2.4 0 1 1-1.7-2.3V9.4a5.3 5.3 0 1 0 4.6 5.2V8.9a8.4 8.4 0 0 0 4.4 1.3V7.3a5.7 5.7 0 0 1-2.9-1.5z',
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/pieceview',
    path: 'M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V3.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.3H7v3.2h2.8V22z',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@pieceview',
    path: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.2V8.8l5.2 3.2z',
  },
]

export function SiteFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [newsletterError, setNewsletterError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault()
    setNewsletterError('')
    if (!/^\S+@\S+\.\S+$/.test(newsletterEmail.trim())) {
      setNewsletterError('Enter a valid email address.')
      return
    }
    if (!supabase) {
      setNewsletterError('Newsletter signup is temporarily unavailable.')
      return
    }
    setSubmitting(true)
    // The function sends the confirmation email, so it owns the write: a plain RPC
    // would put the address on the list without proof that it belongs to whoever
    // typed it.
    const { error } = await supabase.functions.invoke('newsletter-subscribe', {
      body: { email: newsletterEmail.trim() },
    })
    setSubmitting(false)
    if (error) {
      const responseError = typeof error.context?.json === 'function' ? await error.context.json().catch(() => null) : null
      setNewsletterError(responseError?.error || 'We could not start your subscription. Please try again.')
      return
    }
    setSubscribed(true)
    setNewsletterEmail('')
  }

  return (
    <footer className="sf-footer">
      <div className="sf-footer__inner">
        <div className="sf-footer__brand">
          <button type="button" className="sf-footer__logo" onClick={() => navigate('#/')}>
            <BrandMark />
            <strong>Piece View</strong>
          </button>
          <p>
            Premium wigs and extensions, selected for movement, texture and a finish that reads as
            your own. Made in Lagos, worn everywhere.
          </p>
          <div className="sf-socials">
            {socials.map(social => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                title={social.label}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={social.path} fill="currentColor" />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <nav className="sf-footer__col" aria-label="Shop">
          <h2>Shop</h2>
          <button type="button" onClick={() => navigate('#/shop')}>
            <CategoryIcon name="All" />
            All pieces
          </button>
          <button
            type="button"
            onClick={() => navigate('#/shop?c=' + encodeURIComponent('Ready-made human-hair wigs'))}
          >
            <CategoryIcon name="Ready-made human-hair wigs" />
            Ready-made wigs
          </button>
          <button
            type="button"
            onClick={() => navigate('#/shop?c=' + encodeURIComponent('Raw human-hair bundles'))}
          >
            <CategoryIcon name="Raw human-hair bundles" />
            Bundles &amp; closures
          </button>
          <button
            type="button"
            onClick={() =>
              navigate('#/shop?c=' + encodeURIComponent('Haircare and maintenance products'))
            }
          >
            <CategoryIcon name="Haircare and maintenance products" />
            Care &amp; accessories
          </button>
          <button type="button" onClick={() => scrollToSection('hair-guide')}>
            <CategoryIcon name="Selected hair textures and lengths" />
            Hair textures
          </button>
        </nav>

        <nav className="sf-footer__col" aria-label="Help">
          <h2>Help</h2>
          <button type="button" onClick={() => navigate('#/support')}>
            Customer support
          </button>
          <button type="button" onClick={() => navigate('#/shipping')}>
            Shipping &amp; delivery
          </button>
          <button type="button" onClick={() => navigate('#/returns')}>
            Returns &amp; refunds
          </button>
          <button type="button" onClick={() => navigate('#/dashboard/tracking')}>
            Track an order
          </button>
          <button type="button" onClick={() => navigate('#/privacy')}>
            Privacy policy
          </button>
        </nav>

        <section className="sf-newsletter" aria-labelledby="newsletter-title">
          <h2 id="newsletter-title">Be first to know</h2>
          <span>New arrivals, private edits and studio news — sent occasionally.</span>
          {subscribed ? (
            <p className="sf-newsletter__ok" role="status">
              <Check size={16} /> Check your inbox to confirm.
            </p>
          ) : (
            <>
              <form onSubmit={subscribe}>
                <label className="sr-only" htmlFor="newsletter-email">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={event => setNewsletterEmail(event.target.value)}
                  placeholder="Email address"
                  autoComplete="email"
                  required
                />
                <button type="submit" aria-label="Subscribe" disabled={submitting}>
                  <ArrowRight size={16} />
                </button>
              </form>
              <small>Your email is only used for Piece View updates. Unsubscribe any time.</small>
              {newsletterError && (
                <p className="sf-newsletter__error" role="alert">
                  {newsletterError}
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <div className="sf-colophon" aria-hidden="true">
        <em>Hair, considered.</em>
        <span>Piece View</span>
      </div>

      <div className="sf-footer__bottom">
        <p>
          &copy; {COPYRIGHT_YEAR} Piece View. All rights reserved.
        </p>
        <nav aria-label="Policies">
          <button type="button" onClick={() => navigate('#/privacy')}>
            Privacy
          </button>
          <button type="button" onClick={() => navigate('#/returns')}>
            Returns
          </button>
          <button type="button" onClick={() => navigate('#/shipping')}>
            Shipping
          </button>
        </nav>
        <span>Nigeria · NGN &#8358;</span>
      </div>
    </footer>
  )
}
