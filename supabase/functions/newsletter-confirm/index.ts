import { createClient } from 'npm:@supabase/supabase-js@2'

function page(title: string, message: string) {
  return new Response(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Piece View</title><style>body{font:16px/1.6 Arial,sans-serif;background:#fbf6f2;color:#20231f;margin:0;display:grid;min-height:100vh;place-items:center}main{max-width:520px;margin:24px;background:#fff;padding:32px;border:1px solid #e8e6df;border-radius:12px}h1{font:500 32px Georgia,serif}a{color:#9a654f}</style></head><body><main><h1>${title}</h1><p>${message}</p><a href="https://piece-view.vercel.app">Return to Piece View</a></main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

Deno.serve(async request => {
  if (request.method !== 'GET' && request.method !== 'POST') return page('Link not supported', 'Please use the confirmation button from your email.')
  const token = new URL(request.url).searchParams.get('token')
  if (!token || !/^[0-9a-f-]{36}$/i.test(token)) return page('Link not valid', 'This confirmation link is invalid or has already been used.')

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const keySet = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
  const serviceKey = keySet.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return page('Temporarily unavailable', 'Please try again later or contact Piece View support.')

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const now = new Date().toISOString()
  // Only a pending row can be confirmed, so a link that was forwarded or replayed
  // cannot quietly resubscribe somebody a second time.
  const { data, error } = await admin.from('newsletter_subscribers')
    .update({ confirmed_at: now, unsubscribed_at: null, subscribed_at: now, updated_at: now })
    .eq('confirm_token', token).is('confirmed_at', null).select('email').maybeSingle()
  if (error) return page('Temporarily unavailable', 'Please try again later or contact Piece View support.')
  if (!data) return page('Link already used', 'This confirmation link is invalid or has already been used. If you unsubscribed by mistake, subscribe again from the Piece View home page.')

  return page('You are confirmed', 'You are on the list. Piece View updates, new arrivals and private edits will arrive at this address. Every email includes a one-click unsubscribe link.')
})
