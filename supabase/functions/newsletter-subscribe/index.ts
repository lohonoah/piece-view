import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const RESEND_THROTTLE_MS = 10 * 60 * 1000
const IP_WINDOW_MS = 60 * 60 * 1000
const IP_LIMIT = 5

// Identical answer whether the address was new, already confirmed or throttled:
// the response must not reveal who is on the list.
const GENERIC_MESSAGE = 'Check your inbox to confirm your Piece View subscription.'

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

async function hashIp(ip: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip))
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const keySet = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
  const serviceKey = keySet.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return response({ error: 'Newsletter signup is temporarily unavailable.' }, 503)

  // No provider credentials means nothing can be confirmed, so the form has to say
  // so instead of promising an email that will never arrive.
  const resendKey = Deno.env.get('RESEND_API_KEY')
  const from = Deno.env.get('NEWSLETTER_FROM')
  if (!resendKey || !from) return response({ error: 'Newsletter signup is unavailable while our email provider is being set up. Please try again later.' }, 503)

  let body: { email?: unknown }
  try { body = await request.json() } catch { return response({ error: 'Enter a valid email address.' }, 400) }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return response({ error: 'Enter a valid email address.' }, 400)

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

  const ip = (request.headers.get('x-forwarded-for') || request.headers.get('cf-connecting-ip') || '').split(',')[0].trim()
  if (ip) {
    const ipHash = await hashIp(ip)
    const since = new Date(Date.now() - IP_WINDOW_MS).toISOString()
    const { count } = await admin.from('newsletter_signup_requests')
      .select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since)
    if ((count || 0) >= IP_LIMIT) return response({ error: 'Too many signups from this connection. Please try again in an hour.' }, 429)
    await admin.from('newsletter_signup_requests').insert({ ip_hash: ipHash })
    await admin.from('newsletter_signup_requests').delete().lt('created_at', new Date(Date.now() - 2 * 24 * IP_WINDOW_MS).toISOString())
  }

  const { data: existing, error: lookupError } = await admin.from('newsletter_subscribers')
    .select('id,confirmed_at,unsubscribed_at,confirmation_sent_at').eq('email', email).maybeSingle()
  if (lookupError) return response({ error: 'Newsletter signup is temporarily unavailable.' }, 500)

  // Already opted in and still subscribed: nothing to confirm, nothing to resend.
  if (existing?.confirmed_at && !existing?.unsubscribed_at) return response({ message: GENERIC_MESSAGE })

  const lastSent = existing?.confirmation_sent_at ? new Date(existing.confirmation_sent_at).getTime() : 0
  if (lastSent && Date.now() - lastSent < RESEND_THROTTLE_MS) return response({ message: GENERIC_MESSAGE })

  const token = crypto.randomUUID()
  const now = new Date().toISOString()
  // A returning address goes back to pending with a fresh token: confirming clears
  // the unsubscribe flag, because clicking a link delivered to that inbox is the
  // consent the old "no-op on resubscribe" rule was waiting for.
  const { error: writeError } = existing
    ? await admin.from('newsletter_subscribers').update({ confirm_token: token, confirmation_sent_at: now, confirmed_at: null, source: 'storefront', updated_at: now }).eq('id', existing.id)
    : await admin.from('newsletter_subscribers').insert({ email, confirm_token: token, confirmation_sent_at: now, source: 'storefront', updated_at: now })
  if (writeError) return response({ error: 'Newsletter signup is temporarily unavailable.' }, 500)

  const confirmUrl = `${supabaseUrl}/functions/v1/newsletter-confirm?token=${encodeURIComponent(token)}`
  const siteUrl = (Deno.env.get('SITE_URL') || 'https://piece-view.vercel.app').replace(/\/$/, '')
  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `pieceview-confirm-${token}`,
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Confirm your Piece View subscription',
      text: `Confirm that you want Piece View updates at this address:\n\n${confirmUrl}\n\nIf you did not ask for this, ignore this email and you will not be added to the list.`,
      html: `<main style="font:16px/1.6 Arial,sans-serif;color:#20231f;max-width:620px;margin:32px auto;padding:24px"><h1 style="font:500 28px Georgia,serif">One tap and you are in</h1><p>Confirm that you want Piece View updates at this address.</p><p style="margin:28px 0"><a href="${confirmUrl}" style="display:inline-block;background:#20231f;color:#fbf6f2;text-decoration:none;padding:13px 22px;border-radius:999px">Confirm subscription</a></p><hr style="border:0;border-top:1px solid #e8e6df;margin:28px 0"><p style="font-size:12px;color:#777">If you did not ask for this, ignore this email and you will not be added to the list. <a href="${siteUrl}" style="color:#9a654f">Piece View</a></p></main>`,
    }),
  })
  if (!resendResponse.ok) return response({ error: 'We could not send the confirmation email just now. Please try again in a moment.' }, 502)

  return response({ message: GENERIC_MESSAGE })
})
