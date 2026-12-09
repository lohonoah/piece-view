import { MessageCircle, Package, ShoppingBag } from 'lucide-react'
import { formatNaira, SHIPPING_FEE_NGN, STORE_CLAIMS } from '../lib/storeConfig'
import { getStoreSettings } from '../settings'
import { navigate } from './routing'

export type StaticKind = 'support' | 'shipping' | 'returns' | 'privacy'

type Section = { heading: string; body: string[] }

type PageContent = {
  eyebrow: string
  title: string
  intro: string
  sections: Section[]
}

const DELIVERY_FEE = formatNaira(SHIPPING_FEE_NGN)

const pages: Record<StaticKind, PageContent> = {
  support: {
    eyebrow: 'Customer care',
    title: 'We answer as humans',
    intro:
      'Order questions, fit checks, extra photos of a piece, delivery updates — message the studio and someone who actually packs the parcel replies.',
    sections: [
      {
        heading: 'WhatsApp the studio',
        body: [
          'The fastest route is WhatsApp. Send the piece name, your order number if you have one, and what you need — we reply within working hours, Monday to Saturday.',
        ],
      },
      {
        heading: 'Email',
        body: [
          'For receipts, invoices, or anything you need in writing, email the concierge and include your order number so we can pull the record straight away.',
        ],
      },
      {
        heading: 'Orders and tracking',
        body: [
          'Your order history and delivery status live in your account. Sign in, open My orders, and you will see every status change we recorded, with timestamps.',
        ],
      },
      {
        heading: 'Before you order',
        body: [
          'Cap size matters more than anything else for a natural hairline. Measure around your hairline with a soft tape before choosing, and message us if the number sits between two sizes — we will advise.',
          'Colour can read differently on every screen. Ask for additional daylight photos of the exact piece and we will send them from the studio.',
        ],
      },
    ],
  },
  shipping: {
    eyebrow: 'Delivery',
    title: 'Shipping & delivery',
    intro: `A flat ${DELIVERY_FEE} covers standard door delivery anywhere in Nigeria. Nothing is added at the last step.`,
    sections: [
      {
        heading: 'Lagos',
        body: [
          `Lagos orders are dispatched from the studio within ${STORE_CLAIMS.dispatchWindow} of confirmed payment, then delivered in 1–2 working days.`,
          'Pay-on-delivery is available inside Lagos. The rider collects payment on arrival and the parcel is released once it clears.',
        ],
      },
      {
        heading: 'Nationwide',
        body: [
          'Orders outside Lagos travel by courier and arrive in 2–5 working days after dispatch, depending on the state and how remote the address is.',
          'We will send the tracking reference as soon as the courier scans the parcel.',
        ],
      },
      {
        heading: 'Dispatch rules',
        body: [
          'We dispatch after payment is confirmed. Bank transfers are dispatched once the transfer is verified; card payments clear automatically.',
          'Every piece is checked, steamed, and packed before it leaves. If your order needs a custom cap size or density, allow one extra working day for the studio to prepare it.',
        ],
      },
      {
        heading: 'The delivery fee',
        body: [
          `A single flat fee of ${DELIVERY_FEE} applies per order, not per piece — so a bag with three wigs still pays one delivery fee.`,
          'The fee covers standard door delivery. If your address needs a special arrangement, message us before paying and we will confirm the details.',
        ],
      },
    ],
  },
  returns: {
    eyebrow: 'Returns',
    title: 'Returns & refunds',
    intro: `Unworn pieces can come back within ${STORE_CLAIMS.returnWindow} of delivery. We keep the rule simple and apply it the same way to everyone.`,
    sections: [
      {
        heading: 'The window',
        body: [
          `You have ${STORE_CLAIMS.returnWindow} from the delivery date recorded on your order. That date is stored with the order, so there is never a debate about when the clock started.`,
        ],
      },
      {
        heading: 'What qualifies',
        body: [
          'The piece must be unworn, unaltered, and in its original packaging with tags and any included accessories.',
          'Lace that has been cut, custom-sized caps, customised density, and any piece showing signs of wear, styling, or perfume cannot be returned — those pieces cannot be resold honestly.',
        ],
      },
      {
        heading: 'How to start',
        body: [
          'Sign in, open My orders, and tell us which piece you want to return and why. We review requests within 2 working days and reply with the return address and instructions.',
          'Keep the parcel tracked when you send it back. We can only refund what we receive.',
        ],
      },
      {
        heading: 'Refunds',
        body: [
          'Approved refunds return to the original payment method within 5–10 working days of inspection. Bank transfers and card payments are refunded to the same account or card.',
          `The ${DELIVERY_FEE} delivery fee is not refundable, because it has already been paid to the courier.`,
        ],
      },
    ],
  },
  privacy: {
    eyebrow: 'Privacy',
    title: 'What we hold and why',
    intro:
      'This is the short, plain version of how Piece View handles your information. No selling, no advertising profiles, no surprises.',
    sections: [
      {
        heading: 'What we collect',
        body: [
          'Your name, email address, phone number, delivery address, and the items you order. If you create an account we also store your saved addresses, wishlist, and bag.',
          'Payment details never touch our servers. Card payments are handled by Paystack; bank transfer details are recorded only so we can match your payment to your order.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'To prepare and deliver your order, confirm payments, answer support questions, and keep a record of what happened on each order.',
          'We keep order records so returns, refunds, and delivery disputes can be resolved accurately. Access is limited to the studio and administrators who need it.',
        ],
      },
      {
        heading: 'Marketing',
        body: [
          'Newsletter emails are sent only if you subscribe, and every email carries a one-click unsubscribe. Order emails are separate and always sent, because they carry information you need.',
        ],
      },
      {
        heading: 'Your choices',
        body: [
          'Ask us for a copy of what we hold, or ask us to delete your account and the personal details attached to it. Order records may be retained where we are required to keep them for accounting.',
          'Message the studio with the email address on your account and we will action the request.',
        ],
      },
    ],
  },
}

type StaticPageProps = { kind: StaticKind }

export function StaticPage({ kind }: StaticPageProps) {
  const page = pages[kind]
  const settings = getStoreSettings()
  const whatsapp = settings.whatsappNumber.replace(/[^0-9]/g, '')

  return (
    <section className="sf-static">
      <header>
        <p className="sf-kicker">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.intro}</p>
      </header>

      {page.sections.map(section => (
        <div className="sf-static__section" key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map(paragraph => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
      ))}

      <div className="sf-static__actions">
        {kind === 'support' ? (
          <>
            <a
              className="btn"
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello Piece View, I need help with an order.')}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={15} /> WhatsApp the studio
            </a>
            <a className="btn btn--ghost" href={`mailto:${settings.supportEmail}`}>
              {settings.supportEmail}
            </a>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => navigate('#/dashboard/tracking')}
            >
              <Package size={15} /> Track an order
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn" onClick={() => navigate('#/shop')}>
              <ShoppingBag size={15} /> Shop the collection
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => navigate('#/support')}
            >
              Ask the studio
            </button>
          </>
        )}
      </div>
    </section>
  )
}
