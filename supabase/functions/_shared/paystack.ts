import { createClient } from 'npm:@supabase/supabase-js@2'

export function serviceClient() {
  const url = Deno.env.get('SUPABASE_URL')
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
  const key = keys.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) throw new Error('Supabase service credentials are not configured.')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export type PaystackMode = 'test' | 'live'

/**
 * The keys decide which Paystack account is charged. `PAYSTACK_MODE` must be set
 * deliberately next to the key, so a live key can never be used by accident while
 * the deployment still believes it is testing.
 */
export function getPaystackMode(): PaystackMode {
  const mode = (Deno.env.get('PAYSTACK_MODE') || 'test').trim().toLowerCase()
  return mode === 'live' ? 'live' : 'test'
}

export function getPaystackSecretKey(): { secret: string; mode: PaystackMode } {
  const mode = getPaystackMode()
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY')?.trim()
  if (!secret) throw new Error('Paystack secret key is not configured.')
  const prefix = mode === 'live' ? 'sk_live_' : 'sk_test_'
  if (!secret.startsWith(prefix)) {
    throw new Error(
      mode === 'live'
        ? 'Live mode requires a Paystack live secret key.'
        : 'Test mode only accepts a Paystack test secret key.',
    )
  }
  return { secret, mode }
}

export async function verifyPaystackTransaction(reference: string) {
  const { secret } = getPaystackSecretKey()
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Cache-Control': 'no-cache' },
  })
  const result = await response.json()
  if (!response.ok || !result.status) throw new Error('Paystack could not verify this transaction.')
  return result.data as { status: string; amount: number; currency: string; reference: string }
}

export async function settleTransaction(reference: string, transaction: { status: string; amount: number; currency: string }): Promise<'paid' | 'failed' | 'pending'> {
  // Only terminal outcomes should settle the order. Paystack can return
  // pending/processing/ongoing while a customer is still completing payment.
  if (transaction.status !== 'success' && transaction.status !== 'failed' && transaction.status !== 'abandoned') {
    return 'pending'
  }

  const admin = serviceClient()
  const succeeded = transaction.status === 'success'
  const { error } = await admin.rpc('settle_paystack_order', {
    p_reference: reference,
    p_succeeded: succeeded,
    p_amount_kobo: transaction.amount,
    p_currency: transaction.currency,
  })
  if (error) throw new Error(error.message)
  return succeeded ? 'paid' : 'failed'
}

export async function isValidWebhookSignature(rawBody: string, headers: Headers) {
  const signingSecret = Deno.env.get('PAYSTACK_WEBHOOK_SECRET')
  const secretKey = Deno.env.get('PAYSTACK_SECRET_KEY')
  const paystackSignature = headers.get('Paystack-Signature')
  const legacySignature = headers.get('x-paystack-signature')

  if (paystackSignature && signingSecret) {
    const fields = paystackSignature.split(',').map(part => part.trim())
    const timestampText = fields.find(part => part.startsWith('t='))?.slice(2)
    const timestamp = Number(timestampText)
    if (!timestampText || !Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > 300) return false
    const signatures = fields.filter(part => part.startsWith('v1=')).map(part => part.slice(3).split(':').at(-1) || '')
    return await signaturesMatch(signatures, `${timestampText}.${rawBody}`, signingSecret)
  }

  if (legacySignature && secretKey) return await signaturesMatch([legacySignature], rawBody, secretKey)
  return false
}

async function signaturesMatch(signatures: string[], payload: string, secret: string) {
  if (!signatures.length) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign'])
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)))
  const expected = [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('')
  return signatures.some(signature => {
    if (signature.length !== expected.length) return false
    let difference = 0
    for (let index = 0; index < expected.length; index += 1) difference |= expected.charCodeAt(index) ^ signature.toLowerCase().charCodeAt(index)
    return difference === 0
  })
}
