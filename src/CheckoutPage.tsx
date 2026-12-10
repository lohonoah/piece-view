import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { supabase } from './lib/supabase'
import type { CatalogProduct } from './catalog'
import { bankTransferConfig, bankTransferIsConfigured, isPaystackCheckoutEnabled, paystackMode } from './lib/paymentConfig'
import type { PaymentMethod } from './types'
import type { CartItem } from './types'
import { clearCheckoutAttemptToken, createCheckoutFingerprint, getCheckoutAttemptToken, getUnavailableCartItems } from './commerce'
import { getCartItemKey, getWigCustomizationUnitPrice } from './wigCustomization'
import { SHIPPING_FEE_NGN } from './lib/storeConfig'
import './CheckoutPage.css'

const paystackEnabled = isPaystackCheckoutEnabled(import.meta.env.VITE_PAYSTACK_ENABLED, import.meta.env.VITE_PAYSTACK_MODE)
const paystackIsTest = paystackMode(import.meta.env.VITE_PAYSTACK_MODE) === 'test'

type CheckoutProps = {
  cart: CartItem[]
  cartTotal: number
  setOrders: (items: any[]) => void
  setNotifications: (updater: any) => void
  signedIn: boolean
  openAuth: (mode: 'login' | 'signup') => void
  setCart: (items: any[]) => void
  setNotice: (message: string) => void
  catalogProducts: CatalogProduct[]
  catalogLoading: boolean
  currentUser?: { name: string; email: string } | null
}

export function CheckoutPage({ cart, cartTotal, setOrders, setNotifications, signedIn, openAuth, setCart, setNotice, catalogProducts, catalogLoading, currentUser }: CheckoutProps) {
  const unavailableCartItems = catalogLoading
    ? []
    : getUnavailableCartItems(cart, catalogProducts)
  const [nameDraft, setNameDraft] = useState('')
  const [emailDraft, setEmailDraft] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>(bankTransferIsConfigured ? 'Bank Transfer' : 'Pay on delivery')
  const [senderName, setSenderName] = useState('')
  const [senderBank, setSenderBank] = useState('')
  const [transferRef, setTransferRef] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [copied, setCopied] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Signed-in details prefill the fields; typing keeps the draft so a late
  // session resolution can never overwrite what the customer already wrote.
  const name = nameDraft || currentUser?.name || ''
  const email = emailDraft || currentUser?.email || ''

  const shippingFee = SHIPPING_FEE_NGN
  const finalOrderTotal = cartTotal + shippingFee
  const totalItemCount = cart.reduce((total, item) => total + (item.quantity || 1), 0)

  const openCheckoutAuth = (mode: 'login' | 'signup') => {
    localStorage.setItem('pieceview_checkout_return', '#/checkout')
    openAuth(mode)
  }

  const copyAccountNumber = (acc: string) => {
    navigator.clipboard?.writeText(acc).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    })
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !address.trim() || !phone.trim()) return setNotice('Complete all delivery details')
    if (payment === 'Bank Transfer' && !senderName.trim()) return setNotice('Enter the sender account name for your bank transfer')
    if (payment === 'Bank Transfer' && !bankTransferIsConfigured) return setNotice('Bank Transfer is temporarily unavailable. Choose another payment method.')
    if (payment === 'Paystack' && !paystackEnabled) return setNotice('Paystack checkout is temporarily unavailable.')
    if (receiptFile && !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(receiptFile.type)) return setNotice('Receipt must be a JPG, PNG, WebP, or PDF file.')
    if (receiptFile && receiptFile.size > 5 * 1024 * 1024) return setNotice('Receipt must be 5 MB or smaller.')
    if (!supabase) return setNotice('Checkout is unavailable')
    if (catalogLoading) return setNotice('Please wait while we verify current stock')
    if (unavailableCartItems.length) return setNotice('Some cart items are unavailable or exceed current stock. Update your cart before checkout.')

    let clientOrderToken: string
    try {
      const fingerprint = await createCheckoutFingerprint({
        customerName: name,
        customerEmail: email,
        phone,
        shippingAddress: address,
        paymentMethod: payment,
        items: cart.map(item => ({ name: item.name, quantity: item.quantity || 1, customOptions: item.customOptions })),
        transferDetails: payment === 'Bank Transfer' ? {
          senderName,
          senderBank,
          transactionReference: transferRef,
        } : null,
      })
      clientOrderToken = getCheckoutAttemptToken(sessionStorage, fingerprint)
    } catch (attemptError) {
      const message = attemptError instanceof Error ? attemptError.message : 'Unknown storage error'
      return setNotice(`Could not safely prepare checkout: ${message}`)
    }

    setSubmitting(true)

    const rpcResult = await supabase.rpc('place_customer_order', {
      p_customer_name: name.trim(), p_customer_email: email.trim(), p_phone: phone.trim(),
      p_shipping_address: address.trim(), p_payment_method: payment,
      p_items: cart.map(item => ({
        name: item.name,
        quantity: item.quantity || 1,
        ...(item.customOptions ? { customOptions: item.customOptions } : {}),
      })),
      p_transfer_details: payment === 'Bank Transfer' ? {
        senderName: senderName.trim(),
        senderBank: senderBank.trim(),
        transactionReference: transferRef.trim(),
      } : null,
      p_client_order_token: clientOrderToken,
    })

    if (rpcResult.error) { setSubmitting(false); return setNotice(rpcResult.error.message) }
    const created = rpcResult.data?.[0]
    if (!created) { setSubmitting(false); return setNotice('The order could not be confirmed') }
    const publicId = created.order_id

    if (payment === 'Bank Transfer' && receiptFile) {
      const { data: authData } = await supabase.auth.getUser()
      const userId = authData.user?.id
      if (userId) {
        const extension = receiptFile.type === 'application/pdf'
          ? 'pdf'
          : receiptFile.type === 'image/png' ? 'png' : receiptFile.type === 'image/webp' ? 'webp' : 'jpg'
        const receiptPath = `${userId}/${clientOrderToken}/receipt.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('bank-transfer-receipts')
          .upload(receiptPath, receiptFile, {
            cacheControl: '3600',
            contentType: receiptFile.type,
            upsert: true,
          })
        if (uploadError) {
          setSubmitting(false)
          return setNotice(`Order ${publicId} was created, but its receipt could not be uploaded: ${uploadError.message}`)
        }
        const { error: attachError } = await supabase.rpc('attach_bank_transfer_receipt', {
          p_public_id: publicId,
          p_receipt_path: receiptPath,
        })
        if (attachError) {
          setSubmitting(false)
          return setNotice(`Order ${publicId} was created, but receipt attachment failed: ${attachError.message}`)
        }
      }
    }

    if (payment === 'Paystack') {
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke('paystack-initialize', { body: { orderId: publicId } })
      if (paymentError || !paymentData?.authorization_url) {
        const retryable = paymentData?.retryable === true || await retryablePaystackInitialization(paymentError)
        if (retryable) clearCheckoutAttemptToken(sessionStorage, clientOrderToken)
        setSubmitting(false)
        return setNotice(paymentData?.error || paymentError?.message || 'Could not start online payment. Your cart is still saved.')
      }
      // The redirect target comes from the payment provider, so pin it to Paystack
      // rather than trusting whatever URL the response happens to carry.
      if (!isPaystackCheckoutUrl(paymentData.authorization_url)) {
        setSubmitting(false)
        return setNotice('The payment provider returned an unexpected address, so checkout was stopped. Please try again.')
      }
      clearCheckoutAttemptToken(sessionStorage, clientOrderToken)
      window.location.assign(paymentData.authorization_url)
      return
    }

    const orderItems = cart.map(item => {
      const currentProduct = catalogProducts.find(product => product.name === item.name)
      return currentProduct ? {
        ...currentProduct,
        ...item,
        price: getWigCustomizationUnitPrice(currentProduct.price, item.customOptions),
        quantity: item.quantity || 1,
      } : item
    })
    const paymentStatus = payment === 'Bank Transfer' ? 'Awaiting confirmation' : 'Not required'
    const order = {
      id: publicId,
      name,
      email,
      address,
      phone,
      payment,
      paymentStatus,
      transferDetails: payment === 'Bank Transfer' ? {
        senderName: senderName.trim(),
        senderBank: senderBank.trim(),
        transactionReference: transferRef.trim(),
      } : undefined,
      total: Number(created.total),
      status: 'Pending',
      items: orderItems,
      createdAt: new Date().toISOString()
    }
    const existing = JSON.parse(localStorage.getItem('pieceview_orders') || '[]')
    const nextOrders = [order, ...existing]
    localStorage.setItem('pieceview_orders', JSON.stringify(nextOrders))
    setOrders(nextOrders)

    const orderEvent = {
      id: `order-${Date.now()}`,
      type: 'order',
      title: payment === 'Bank Transfer' ? 'Transfer order placed' : 'Order placed',
      message: `${publicId} confirmed · ${payment === 'Bank Transfer' ? 'Awaiting verification' : 'Pay on delivery'}`,
      time: 'Just now',
      read: false,
      route: '#/dashboard/orders'
    }
    setNotifications((previous: any[]) => {
      const next = [orderEvent, ...previous].slice(0, 20)
      localStorage.setItem('pieceview_notifications', JSON.stringify(next))
      return next
    })
    setCart([])
    localStorage.setItem('pieceview_cart', '[]')
    clearCheckoutAttemptToken(sessionStorage, clientOrderToken)
    setNotice(payment === 'Bank Transfer' ? `Order ${publicId} received! We will verify your transfer and notify you.` : `Order ${publicId} placed successfully`)
    window.location.hash = '#/dashboard/orders'
  }

  if (!signedIn) return <section className="checkout-page checkout-signin-page cx-checkout"><div className="checkout-signin-card"><p className="landing-eyebrow">YOUR BAG IS SAVED</p><h1>Sign in to finish checkout</h1><p>An account keeps your order history and delivery updates together. Your bag will still be here when you return.</p><div><button type="button" onClick={() => openCheckoutAuth('login')}>Sign in</button><button type="button" className="checkout-signup-button" onClick={() => openCheckoutAuth('signup')}>Create an account</button></div><button type="button" className="checkout-return-button" onClick={() => { window.location.hash = '#/cart' }}>Return to your bag</button></div></section>
  return <section className="checkout-page cx-checkout">
    <form className="checkout-form" onSubmit={submit}>
      <header className="checkout-intro">
        <p className="landing-eyebrow">PIECE VIEW CHECKOUT</p>
        <h1>Almost yours</h1>
        <p>Confirm your delivery details and choose how you’d like to pay.</p>
      </header>
      <ol className="checkout-progress" aria-label="Checkout progress">
        <li className="active"><span>01</span><strong>Delivery &amp; payment</strong></li>
        <li><span>02</span><strong>Confirmation</strong></li>
      </ol>
      {catalogLoading && <p className="checkout-status" role="status">Checking current stock...</p>}
      {unavailableCartItems.length > 0 && <p className="cart-stock-warning" role="alert">Some pieces in your cart are unavailable or exceed current stock. Return to your cart to adjust them.</p>}
      <section className="checkout-form-section" aria-labelledby="delivery-heading">
        <div className="checkout-section-heading">
          <span>01</span>
          <div><h2 id="delivery-heading">Delivery details</h2><p>Where should we send your order?</p></div>
        </div>
        <label>Full name<input value={name} onChange={event => setNameDraft(event.target.value)} autoComplete="name" required /></label>
        <label>Email address<input type="email" value={email} onChange={event => setEmailDraft(event.target.value)} autoComplete="email" required /></label>
        <label>Phone number<input value={phone} onChange={event => setPhone(event.target.value)} placeholder="+234" autoComplete="tel" required /></label>
        <label>Delivery address<textarea value={address} onChange={event => setAddress(event.target.value)} placeholder="Street, city, state" autoComplete="street-address" required /></label>
      </section>
      <fieldset className="checkout-payment-methods">
        <legend>Payment method</legend>
        <p className="checkout-group-copy">Choose the option that works best for you.</p>
        {bankTransferIsConfigured && <label className={`checkout-payment-option ${payment === 'Bank Transfer' ? 'selected' : ''}`}>
          <input type="radio" name="payment" checked={payment === 'Bank Transfer'} onChange={() => setPayment('Bank Transfer')} />
          <span className="checkout-payment-option-copy"><strong>Direct Bank Transfer</strong><small>Transfer directly from your banking app.</small></span>
          <small className="payment-badge-pill">Available</small>
        </label>}
        <label className={`checkout-payment-option ${payment === 'Pay on delivery' ? 'selected' : ''}`}>
          <input type="radio" name="payment" checked={payment === 'Pay on delivery'} onChange={() => setPayment('Pay on delivery')} />
          <span className="checkout-payment-option-copy"><strong>Pay on delivery</strong><small>Pay when your package arrives in Lagos.</small></span>
        </label>
        {paystackEnabled && <label className={`checkout-payment-option ${payment === 'Paystack' ? 'selected' : ''}`}>
          <input type="radio" name="payment" checked={payment === 'Paystack'} onChange={() => setPayment('Paystack')} />
          <span className="checkout-payment-option-copy"><strong>Pay securely with Paystack</strong><small>Continue to Paystack’s hosted checkout.</small></span>
          <small className={`payment-badge-pill${paystackIsTest ? ' paystack-test-pill' : ''}`}>{paystackIsTest ? 'TEST MODE' : 'SECURE'}</small>
        </label>}
        {paystackEnabled && payment === 'Paystack' && <p className="checkout-payment-hint">{paystackIsTest ? 'Test mode only: no real payment will be taken. You’ll be redirected to Paystack’s test checkout.' : 'You’ll be redirected to Paystack’s secure checkout to complete payment. Your card details never touch our servers.'}</p>}
      </fieldset>
      {/* Rendered after the option list: inside it, opening the panel split the
          three choices apart and pushed the rest of the form down a phone screen. */}
      {bankTransferIsConfigured && payment === 'Bank Transfer' && <section className="bank-transfer-box" aria-labelledby="bank-transfer-heading">
        <h2 className="bank-transfer-box__heading" id="bank-transfer-heading">Transfer details</h2>
        <p className="transfer-instructions">Transfer the exact total to our verified store account below, then enter your sender name to confirm your order.</p>
        <div className="bank-account-card">
          <div className="bank-row"><span>Bank Name</span><strong>{bankTransferConfig.bankName}</strong></div>
          <div className="bank-row"><span>Account Number</span><div className="acct-number-copy"><strong className="number-display">{bankTransferConfig.accountNumber}</strong><button type="button" className="copy-acct-btn" onClick={() => copyAccountNumber(bankTransferConfig.accountNumber)}>{copied ? '✓ Copied' : 'Copy number'}</button></div></div>
          <div className="bank-row"><span>Account Name</span><strong>{bankTransferConfig.accountName}</strong></div>
          <div className="bank-row"><span>Amount Due</span><strong className="amount-highlight">₦{(cartTotal + shippingFee).toLocaleString('en-NG')}</strong></div>
        </div>
        <div className="transfer-inputs">
          <label>Sender account name <span className="required-star">*</span>
            <input value={senderName} onChange={event => setSenderName(event.target.value)} placeholder="e.g. Chioma Adeleke" required={payment === 'Bank Transfer'} />
          </label>
          <label>Sender bank name <span>(optional)</span>
            <input value={senderBank} onChange={event => setSenderBank(event.target.value)} placeholder="e.g. Zenith, Access, Kuda" />
          </label>
          <label>Transaction reference or note <span>(optional)</span>
            <input value={transferRef} onChange={event => setTransferRef(event.target.value)} placeholder="e.g. Session ID or receipt reference" />
          </label>
          <label>Payment receipt <span>(optional)</span>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" onChange={event => setReceiptFile(event.target.files?.[0] || null)} />
          </label>
        </div>
      </section>}
      <button className="checkout-submit-button" type="submit" disabled={!cart.length || submitting || catalogLoading || unavailableCartItems.length > 0}>{submitting ? (payment === 'Paystack' ? 'Starting secure payment…' : 'Confirming order…') : payment === 'Paystack' ? 'Continue to secure payment' : payment === 'Bank Transfer' ? 'I Have Made This Transfer' : 'Place order'}</button>
    </form>
    <aside className="cart-summary checkout-summary">
      <p className="landing-eyebrow">YOUR SELECTION</p>
      <h2>Order summary</h2>
      <ul className="checkout-summary-items">
        {cart.map(item => {
          const currentProduct = catalogProducts.find(product => product.name === item.name)
          const itemImage = currentProduct?.image || item.image
          const itemPrice = getWigCustomizationUnitPrice(currentProduct?.price ?? item.price, item.customOptions)
          return <li key={getCartItemKey(item)}>
            {itemImage ? <img src={itemImage} alt="" loading="lazy" decoding="async" /> : <span className="checkout-item-placeholder">PV</span>}
            <span className="checkout-item-details"><strong>{item.name}</strong><small>Qty {item.quantity || 1}</small>{item.customOptions&&<small>{item.customOptions.capSize} cap · {item.customOptions.density} density · {item.customOptions.laceType}</small>}</span>
            <strong>₦{(itemPrice * (item.quantity || 1)).toLocaleString('en-NG')}</strong>
          </li>
        })}
      </ul>
      <div><span>Subtotal · {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}</span><strong>₦{cartTotal.toLocaleString('en-NG')}</strong></div>
      <div><span>Delivery fee</span><strong>₦{shippingFee.toLocaleString('en-NG')}</strong></div>
      <div className="summary-total-row"><span>Total</span><strong>₦{finalOrderTotal.toLocaleString('en-NG')}</strong></div>
      <p className="checkout-summary-note">{payment === 'Paystack' ? 'Payment details are entered on Paystack’s hosted checkout.' : 'Your delivery fee is shown separately above.'}</p>
    </aside>
  </section>
}

function getPaymentReference(route: string) {
  const query = route.split('?')[1] || window.location.search.slice(1)
  const params = new URLSearchParams(query)
  const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '')
  return params.get('reference') || params.get('trxref') || hashParams.get('reference') || hashParams.get('trxref')
}

/** Only Paystack's own hosted checkout may receive the customer. */
function isPaystackCheckoutUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === 'paystack.com' || url.hostname.endsWith('.paystack.com'))
  } catch {
    return false
  }
}

async function retryablePaystackInitialization(error: unknown): Promise<boolean> {
  if (typeof error !== 'object' || error === null || !('context' in error)) return false
  const context = error.context
  if (!(context instanceof Response)) return false
  try {
    const body: unknown = await context.clone().json()
    return typeof body === 'object' && body !== null && 'retryable' in body && body.retryable === true
  } catch {
    return false
  }
}

export function PaymentReturnPage({ route, setCart }: { route: string; setCart: (items: any[]) => void }) {
  const reference = getPaymentReference(route)
  const [state, setState] = useState<'checking' | 'paid' | 'failed' | 'pending' | 'error'>(
    !reference ? 'failed' : !supabase ? 'error' : 'checking'
  )
  const [message, setMessage] = useState(
    !reference
      ? 'No payment reference was returned. Your cart has been kept safe.'
      : !supabase
        ? 'Payment verification is unavailable. Please contact support before retrying.'
        : 'Confirming your payment with Paystack…'
  )
  const ran = useRef(false)
  useEffect(() => {
    if (!reference || !supabase || ran.current) return
    ran.current = true
    supabase.functions.invoke('paystack-verify', { body: { reference } }).then(({ data, error }) => {
      if (error || !data) { setState('error'); setMessage(data?.error || error?.message || 'We could not verify this payment yet. Please retry shortly.'); return }
      if (data.paid) {
        setState('paid'); setMessage(`Payment confirmed for order ${data.order_id}.`)
        setCart([]); localStorage.setItem('pieceview_cart', '[]')
      } else if (data.pending) {
        setState('pending'); setMessage('Paystack is still processing this payment. Your order and cart are being kept safe. Check again shortly.')
      } else {
        setState('failed'); setMessage('Paystack confirmed that this payment was not completed. Your cart is still available to retry.')
      }
    }).catch(() => { setState('error'); setMessage('We could not verify this payment yet. Please retry shortly.') })
  }, [reference, setCart])
  return <section className="payment-return-page cx-checkout" aria-live="polite"><p className="landing-eyebrow">PAYSTACK CHECKOUT</p><h1>{state === 'checking' ? 'Confirming payment' : state === 'paid' ? 'Payment received' : state === 'failed' ? 'Payment not completed' : state === 'pending' ? 'Payment is processing' : 'We’re checking your payment'}</h1><p>{message}</p>{state !== 'checking' && <div><button onClick={() => { if (state === 'pending') { window.location.reload(); return }; window.location.hash = state === 'paid' ? '#/dashboard/orders' : '#/cart' }}>{state === 'paid' ? 'View my orders' : state === 'pending' ? 'Check again' : 'Return to cart'}</button>{state === 'error' && <button className="payment-retry" onClick={() => { ran.current = false; setState('checking'); setMessage('Confirming your payment with Paystack…'); window.location.reload() }}>Retry verification</button>}</div>}</section>
}
