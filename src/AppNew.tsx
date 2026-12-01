import { BrandMark } from './BrandMark'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, Bell, ChevronRight, CircleHelp, Clock, Heart, LayoutDashboard, LogOut, MapPin, Menu, MessageCircle, Package, RotateCcw, Search, Settings, ShoppingBag, Star, X } from 'lucide-react'
import { AdminCatalog } from './AdminCatalog'
import { AdminOrders } from './AdminOrders'
import { CheckoutPage, PaymentReturnPage } from './CheckoutPage'
import { MarketingAdmin } from './MarketingAdmin'
import { TrackingPage } from './TrackingPage'
import { mapCatalogProduct, PRODUCT_CATEGORIES, type CatalogProduct } from './catalog'
import { getStoreSettings } from './settings'
import './AppNew.css'
import './AdminDesign.css'
import './CustomerDesign.css'
import './catalog-badges.css'
import './BrandPalette.css'
import './CustomerStoreHeader.css'
import './AuthResponsive.css'
import { supabase } from './lib/supabase'

const LazyAnalytics = lazy(() => import('./Analytics').then(module => ({ default: module.Analytics })))

const routeTitle: Record<string,string> = { overview:'Overview', orders:'My orders', tracking:'Track order', wishlist:'Wishlist', addresses:'Saved addresses', account:'Account', transactions:'Transactions', collection:'Collection', settings:'Account settings', help:'Help center', returns:'Returns & refunds', shipping:'Shipping & delivery', support:'Customer support' }
const COPYRIGHT_YEAR = new Date().getFullYear()

function navigate(hash:string){ window.location.hash = hash }
function navigateToAbout(){const target=document.getElementById('story');if(target){target.scrollIntoView({behavior:'smooth'});return}navigate('#/' );window.setTimeout(()=>document.getElementById('story')?.scrollIntoView({behavior:'smooth'}),120)}

function Landing({openAuth,catalogProducts,catalogLoading,catalogError,signedIn,currentUser,authReady,cartCount,wishlistCount}:{openAuth:(mode:'login'|'signup')=>void,catalogProducts:CatalogProduct[],catalogLoading:boolean,catalogError:string,signedIn:boolean,currentUser:{name:string,email:string}|null,authReady:boolean,cartCount:number,wishlistCount:number}){
  const activeProducts=catalogProducts.filter(product=>product.active!==false)
  return <div className="landing">
    <CustomerStoreHeader signedIn={signedIn} currentUser={currentUser} authReady={authReady} openAuth={openAuth} cartCount={cartCount} wishlistCount={wishlistCount}/>
    <main>
      <section className="hero"><div className="hero-copy"><p className="landing-eyebrow">THE NEW HAIR STANDARD</p><h1>Beautifully made.<br/><em>Unmistakably yours.</em></h1><p>Premium wigs and extensions designed for effortless wear, natural finishes, and confidence that lasts.</p><div className="hero-actions"><button className="hero-primary" onClick={()=>navigate('#/shop')}>Explore collection <ArrowRight size={17}/></button><button className="hero-secondary" onClick={()=>navigate('#/dashboard/overview')}>My account</button></div></div><div className="hero-image"><img src="/hair/hd-lace.jpg" alt="Premium Piece View lace wig" onError={(e)=>{const t=e.currentTarget;t.style.display='none';const p=t.closest('.hero-image') as HTMLElement|null;if(p)p.style.background='linear-gradient(135deg,#e8e5dc 0%,#d4c8b8 100%)'}}/><div className="hero-card"><span>Limited edition</span><strong>Silk Press Bob</strong><p>From {String.fromCharCode(8358)}48,500</p></div></div></section>
      <section className="trust-strip"><div><strong>100%</strong><span>Premium human hair</span></div><div><strong>4.9/5</strong><span>Customer rating</span></div><div><strong>48 hr</strong><span>Lagos dispatch</span></div><div><strong>7 day</strong><span>Easy returns</span></div></section>
      <section className="landing-collection" id="collection"><div className="section-heading"><div><p className="landing-eyebrow">SHOP THE EDIT</p><h2>Made to be noticed</h2></div><button onClick={()=>navigate('#/shop')}>View all pieces <ArrowRight size={16}/></button></div>{catalogLoading?<p className="catalog-empty">Loading products...</p>:catalogError?<p className="catalog-empty" role="alert">Unable to load products: {catalogError}</p>:activeProducts.length?<div className="landing-grid">{activeProducts.map(product=><article className="landing-product" key={product.id||product.name}><div><img src={product.image} alt={product.name}/><span>{product.tag||product.category}</span></div><h3><button className="product-title-link" onClick={()=>navigate('#/shop/product/'+(product.id??encodeURIComponent(product.name)))}>{product.name}</button></h3><p>{[product.type,product.texture,product.length].filter(Boolean).join(' | ')}</p><CatalogPrice product={product}/><CatalogStock product={product}/></article>)}</div>:<p className="catalog-empty">No products are available yet.</p>}</section>
      <section className="story" id="story"><div><p className="landing-eyebrow">OUR PROMISE</p><h2>Luxury that feels like you.</h2></div><p>Every Piece View style is selected for movement, texture, and a seamless finish?so it can become part of your rhythm, not the center of it.</p></section>
    </main>
    <LandingFooter />
  </div>
}

function LandingFooter(){
  const [newsletterEmail,setNewsletterEmail]=useState('')
  const [subscribed,setSubscribed]=useState(false)
  const [newsletterError,setNewsletterError]=useState('')
  const [newsletterSubmitting,setNewsletterSubmitting]=useState(false)
  const subscribe=async(event:React.FormEvent)=>{event.preventDefault();setNewsletterError('');if(!/^\S+@\S+\.\S+$/.test(newsletterEmail.trim()))return setNewsletterError('Enter a valid email address.');if(!supabase)return setNewsletterError('Newsletter signup is temporarily unavailable.');setNewsletterSubmitting(true);const {error}=await supabase.rpc('subscribe_to_newsletter',{p_email:newsletterEmail.trim()});setNewsletterSubmitting(false);if(error)return setNewsletterError(error.message);setSubscribed(true);setNewsletterEmail('')}
  return <footer className="landing-footer">
    <div className="footer-main">
      <section className="footer-brand"><button type="button" className="footer-logo" onClick={()=>navigate('#/')}><BrandMark/><strong>PIECE VIEW</strong></button><p>Premium wigs and extensions made for effortless beauty, natural finishes, and confidence that lasts.</p><div className="footer-socials"><a className="instagram" href="https://www.instagram.com/pieceview" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="instagram-gradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD776"/><stop offset=".48" stopColor="#F04770"/><stop offset="1" stopColor="#A44BCE"/></linearGradient></defs><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2"/><circle cx="17.7" cy="6.7" r="1.2" fill="#F04770"/></svg></a><a className="tiktok" href="https://www.tiktok.com/@pieceview" target="_blank" rel="noreferrer" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5v10.2a3.5 3.5 0 1 1-2.6-3.4v2.8a.9.9 0 1 0-.9.9V3.5h3.5c.2 2.2 1.7 3.8 4.1 4.1v3.1a8 8 0 0 1-4.1-1.6" fill="none" stroke="#25F4EE" strokeWidth="2.4" strokeLinejoin="round" transform="translate(-1 0.7)"/><path d="M14.5 3.5v10.2a3.5 3.5 0 1 1-2.6-3.4v2.8a.9.9 0 1 0-.9.9V3.5h3.5c.2 2.2 1.7 3.8 4.1 4.1v3.1a8 8 0 0 1-4.1-1.6" fill="none" stroke="#FE2C55" strokeWidth="2.4" strokeLinejoin="round" transform="translate(0.7 -0.3)"/><path d="M14.5 3.5v10.2a3.5 3.5 0 1 1-2.6-3.4v2.8a.9.9 0 1 0-.9.9V3.5h3.5c.2 2.2 1.7 3.8 4.1 4.1v3.1a8 8 0 0 1-4.1-1.6" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round"/></svg></a><a className="facebook" href="https://www.facebook.com/pieceview" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1877F2"/><path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.3-1.4 1.4-1.4h1.5V4.5c-.7-.1-1.4-.2-2.2-.2-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.8h2.5v7z" fill="#fff"/></svg></a><a className="youtube" href="https://www.youtube.com/@pieceview" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.2" y="5" width="19.6" height="14" rx="4" fill="#FF0033"/><path d="m10 9 5.5 3-5.5 3z" fill="#fff"/></svg></a></div></section>
      <nav className="footer-links"><div><h2>Company</h2><button onClick={navigateToAbout}>About</button></div><div><h2>Shop</h2><button onClick={()=>navigate('#/shop')}>All pieces</button><button onClick={()=>navigate('#/shop')}>Wigs</button><button onClick={()=>navigate('#/shop')}>Lace frontals</button><button onClick={()=>navigate('#/shop')}>Extensions</button></div><div><h2>Help</h2><button onClick={()=>navigate('#/support')}>Customer support</button><button onClick={()=>navigate('#/shipping')}>Shipping & delivery</button><button onClick={()=>navigate('#/returns')}>Returns & refunds</button><button onClick={()=>navigate('#/dashboard/tracking')}>Track an order</button></div><div><h2>Account</h2><button onClick={()=>navigate('#/dashboard/account')}>My account</button><button onClick={()=>navigate('#/dashboard/orders')}>My orders</button><button onClick={()=>navigate('#/dashboard/wishlist')}>Wishlist</button><button onClick={()=>navigate('#/dashboard/addresses')}>Saved addresses</button></div></nav>
      <section className="footer-newsletter"><p>THE PIECE VIEW LETTER</p><h2>Be first to know.</h2><span>New arrivals, private edits, and studio news.</span>{subscribed?<p className="newsletter-success" role="status">✓ You’re on the list. Email updates are coming soon.</p>:<><form onSubmit={subscribe}><input type="email" value={newsletterEmail} onChange={event=>setNewsletterEmail(event.target.value)} placeholder="Email address" aria-label="Email address" required/><button type="submit" aria-label="Subscribe" disabled={newsletterSubmitting}><ArrowRight/></button></form><small className="newsletter-consent">Subscribe to receive occasional Piece View updates. Your email is only used for these updates.</small>{newsletterError&&<p className="newsletter-error" role="alert">{newsletterError}</p>}</>}</section>
    </div>
    <div className="footer-bottom"><p>© {COPYRIGHT_YEAR} Piece View. All rights reserved.</p><div><button onClick={()=>navigate('#/privacy')}>Privacy policy</button><button onClick={()=>navigate('#/returns')}>Returns policy</button><button onClick={()=>navigate('#/shipping')}>Shipping policy</button></div><span>Nigeria · NGN ₦</span></div>
  </footer>
}

function App(){
  const [hash,setHash]=useState(window.location.hash || '#/')
  const [menuOpen,setMenuOpen]=useState(false)
  useEffect(()=>{
    if(!menuOpen)return
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false)}
    window.addEventListener('keydown',closeOnEscape)
    return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)}
  },[menuOpen])
  const [authOpen,setAuthOpen]=useState(window.location.hash.startsWith('#/auth/'))
  const [authMode,setAuthMode]=useState<'login'|'signup'|'forgot'|'reset'>(window.location.hash==='#/auth/signup'?'signup':window.location.hash==='#/auth/forgot'?'forgot':window.location.hash==='#/auth/reset'?'reset':'login')

  const passwordResetRoute=window.location.pathname.replace(/\/$/, '') === '/reset-password'

  const [signedIn,setSignedIn]=useState(false)
  const [authReady,setAuthReady]=useState(!supabase)
  const [currentUser,setCurrentUser]=useState<{name:string,email:string}|null>(null)
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [name,setName]=useState('')
  const [confirmPassword,setConfirmPassword]=useState('')
  const [error,setError]=useState('')

  const [query,setQuery]=useState('')
  const [notice,setNotice]=useState('')
  const [isAdmin,setIsAdmin]=useState(false)
  const [authUserId,setAuthUserId]=useState<string|null>(null)
  const authUserIdRef=useRef<string|null>(null)
  const [adminRoleLoading,setAdminRoleLoading]=useState(false)
  const [adminRoleError,setAdminRoleError]=useState('')
  const [authLoading,setAuthLoading]=useState(false)
  const [cart,setCart]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem('pieceview_cart')||'[]')}catch{return []}})
  const [wishlist,setWishlist]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('pieceview_wishlist')||'[]')}catch{return []}})
  const [addresses,setAddresses]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem('pieceview_addresses')||'[]')}catch{return []}})
  const [orders,setOrders]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem('pieceview_orders')||'[]')}catch{return []}})
  const [backendReady,setBackendReady]=useState(false)
  const [notificationsOpen,setNotificationsOpen]=useState(false)
  const [notifications,setNotifications]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem('pieceview_notifications')||'[]')}catch{return []}})
  const [miniCartOpen,setMiniCartOpen]=useState(false)
  const [authStatus,setAuthStatus]=useState<'sent'|'verified'|null>(null)
  const [catalogProducts,setCatalogProducts]=useState<CatalogProduct[]>([])
  const [catalogLoading,setCatalogLoading]=useState(Boolean(supabase))
  const [catalogError,setCatalogError]=useState(supabase?'':'Product catalog is not configured.')

  useEffect(()=>{
    const client=supabase
    if(!client)return
    let active=true
    let authEventSequence=0
    const syncSession=(session:any,event?:string)=>{
      if(!session?.user){
        authUserIdRef.current=null
        setAuthUserId(null)
        setCurrentUser(null)
        setSignedIn(false)
        setAuthReady(true)
        setIsAdmin(false)
        setAdminRoleLoading(false)
        setAdminRoleError('')
        setBackendReady(false)
        return
      }
      const userId=session.user.id
      if(authUserIdRef.current!==userId){
        authUserIdRef.current=userId
        setAuthUserId(userId)
        setIsAdmin(false)
        setAdminRoleLoading(true)
        setAdminRoleError('')
      }
      const user={name:session.user.user_metadata?.full_name||session.user.email?.split('@')[0]||'User',email:session.user.email||''}
      setCurrentUser(user)
      setSignedIn(true)
      setAuthReady(true)
      if(event==='SIGNED_IN'&&localStorage.getItem('pieceview_pending_verification')===session.user.email){
        localStorage.removeItem('pieceview_pending_verification')
        setAuthStatus('verified')
        const verifiedEvent={id:'verified-'+Date.now(),type:'verification',title:'Email verified',message:'Your Piece View account is ready',time:'Just now',read:false,route:'#/dashboard/overview'}
        setNotifications(previous=>{const next=[verifiedEvent,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(next));return next})
        navigate('#/dashboard/overview')
      }
    }
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      const sequence=++authEventSequence
      window.setTimeout(()=>{if(active&&sequence===authEventSequence)syncSession(session,event)},0)
    })
    client.auth.getSession().then(({data:{session}})=>{
      if(!active)return
      if(authEventSequence===0)syncSession(session)
      if(session?.user&&new URLSearchParams(window.location.search).get('verified')==='1'){
        localStorage.removeItem('pieceview_pending_verification')
        setAuthStatus('verified')
        window.history.replaceState({},'',window.location.pathname)
        navigate('#/dashboard/overview')
      }
    }).catch(()=>{if(active)setAuthReady(true)})
    return()=>{active=false;subscription.unsubscribe()}
  },[])
  useEffect(()=>{
    const client=supabase
    if(!client||!authUserId)return
    let active=true
    client.from('profiles').select('role').eq('id',authUserId).maybeSingle().then(({data,error})=>{
      if(!active)return
      setIsAdmin(!error&&data?.role==='admin')
      setAdminRoleError(error?.message||(!data?'Account profile could not be found.':''))
      setAdminRoleLoading(false)
    })
    return()=>{active=false}
  },[authUserId])
  useEffect(()=>{const client=supabase;if(!client)return;let active=true;const loadCatalog=async()=>{const {data,error}=await client.from('catalog_products').select('id,name,category,product_type,texture,product_length,price,old_price,image,image_path,tag,stock_quantity,active').order('created_at',{ascending:true});if(!active)return;setCatalogLoading(false);if(error){setCatalogError(error.message);return}setCatalogError('');setCatalogProducts((data||[]).map(mapCatalogProduct))};loadCatalog();const channel=client.channel('store-catalog').on('postgres_changes',{event:'*',schema:'public',table:'catalog_products'},loadCatalog).subscribe();return()=>{active=false;client.removeChannel(channel)}},[])
  useEffect(()=>{if(!signedIn||!supabase)return;const client=supabase;const load=async()=>{const {data:{user}}=await client.auth.getUser();if(!user)return;const [cartRows,wishlistRows,addressRows,orderRows]=await Promise.all([client.from('customer_cart').select('*').eq('user_id',user.id),client.from('customer_wishlist').select('*').eq('user_id',user.id),client.from('customer_addresses').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),client.from('customer_orders').select('*,customer_order_items(*)').eq('user_id',user.id).order('created_at',{ascending:false})]);if(cartRows.data)setCart(cartRows.data.map(row=>({name:row.product_name,type:row.product_type,price:Number(row.price),image:row.image,quantity:row.quantity})));if(wishlistRows.data)setWishlist(wishlistRows.data.map(row=>row.product_name));if(addressRows.data)setAddresses(addressRows.data.map(row=>({id:row.id,label:row.label,address:row.address,phone:row.phone||''})));if(orderRows.data){setOrders(orderRows.data.map(row=>({id:row.public_id,name:row.customer_name,email:row.customer_email,address:row.shipping_address,phone:row.phone,payment:row.payment_method,paymentStatus:row.payment_status,total:Number(row.total),status:row.status,createdAt:row.created_at,items:(row.customer_order_items||[]).map((item:any)=>({name:item.product_name,type:item.product_type,price:Number(item.price),quantity:item.quantity,image:item.image}))})));if(orderRows.data.length){setNotifications(previous=>{if(previous.some(item=>item.type==='order'&&previous.length))return previous;const loaded=orderRows.data.slice(0,5).map((row:any)=>({id:`order-${row.public_id}`,type:'order',title:'Order update',message:`${row.public_id} is ${row.status.toLowerCase()}`,time:new Date(row.created_at).toLocaleDateString(),read:true,route:'#/dashboard/orders'}));const next=[...loaded,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(next));return next})}}setBackendReady(true)};load()},[signedIn])
  useEffect(()=>{
    if(!signedIn||!backendReady||!supabase)return;
    const client=supabase;
    const timer=window.setTimeout(async()=>{
      const {data:{user}}=await client.auth.getUser();
      if(!user)return;
      await client.from('customer_cart').delete().eq('user_id',user.id);
      if(cart.length)await client.from('customer_cart').insert(cart.map(item=>({user_id:user.id,product_name:item.name,product_type:item.type||null,price:item.price,image:item.image||null,quantity:item.quantity||1,updated_at:new Date().toISOString()})))
    },400);
    return()=>window.clearTimeout(timer)
  },[cart,signedIn,backendReady])
  useEffect(()=>{
    if(!signedIn||!backendReady||!supabase)return;
    const client=supabase;
    const timer=window.setTimeout(async()=>{
      const {data:{user}}=await client.auth.getUser();
      if(!user)return;
      await client.from('customer_wishlist').delete().eq('user_id',user.id);
      if(wishlist.length)await client.from('customer_wishlist').insert(wishlist.map(name=>({user_id:user.id,product_name:name})))
    },400);
    return()=>window.clearTimeout(timer)
  },[wishlist,signedIn,backendReady])
  useEffect(()=>{const change=()=>{const nextHash=window.location.hash || '#/';setHash(nextHash);setMenuOpen(false);const auth=nextHash.startsWith('#/auth/');setAuthOpen(auth);if(auth)setAuthMode(nextHash==='#/auth/signup'?'signup':nextHash==='#/auth/forgot'?'forgot':nextHash==='#/auth/reset'?'reset':'login');window.scrollTo({top:0,behavior:'smooth'})};change();window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[])
  const route=hash.replace(/^#\/dashboard\//,'')
  const dashboard=hash.startsWith('#/dashboard/')
  const submitAuth=async (event:React.FormEvent)=>{
    event.preventDefault()
    const normalizedEmail=email.trim().toLowerCase()
    if(!supabase)return setError('Authentication is not configured.')

    if(authMode==='forgot'){
      if(!/^\S+@\S+\.\S+$/.test(normalizedEmail))return setError('Enter a valid email address.')
      setError('')
      setAuthLoading(true)
      const {error}=await supabase.auth.resetPasswordForEmail(normalizedEmail,{redirectTo:`${window.location.origin}/reset-password`})
      setAuthLoading(false)
      if(error)return setError(error.message)
      setNotice('Password reset email sent')
      setAuthOpen(false)
      if(window.location.hash.startsWith('#/auth/'))navigate('#/')
      return
    }

    if(authMode==='reset'){
      if(password.length<8)return setError('Password must be at least 8 characters.')
      if(password!==confirmPassword)return setError('Passwords do not match.')
      setError('')
      setAuthLoading(true)
      const {error}=await supabase.auth.updateUser({password})
      setAuthLoading(false)
      if(error)return setError(error.message)
      setPassword('')
      setConfirmPassword('')
      setNotice('Password updated successfully')
      navigate('#/dashboard/overview')
      return
    }

    if(!/^\S+@\S+\.\S+$/.test(normalizedEmail))return setError('Enter a valid email address.')
    if(password.length<8)return setError('Password must be at least 8 characters.')
    if(authMode==='signup'&&name.trim().length<2)return setError('Enter your full name.')
    if(authMode==='signup'&&password!==confirmPassword)return setError('Passwords do not match.')

    setError('')
    setAuthLoading(true)
    const result=authMode==='signup'
      ?await supabase.auth.signUp({
          email:normalizedEmail,
          password,
          options:{data:{full_name:name.trim()},emailRedirectTo:`${window.location.origin}/?verified=1`}
        })
      :await supabase.auth.signInWithPassword({email:normalizedEmail,password})
    setAuthLoading(false)

    if(authMode==='login'&&!result.error&&result.data.session){
      const signedInEvent={id:`login-${Date.now()}`,type:'account',title:'Signed in successfully',message:`Welcome back, ${normalizedEmail}`,time:'Just now',read:false,route:'#/dashboard/overview'}
      setNotifications(previous=>{const next=[signedInEvent,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(next));return next})
    }

    if(result.error){
      const message=result.error.message.toLowerCase().includes('email not confirmed')
        ?'Please confirm your email address before signing in.'
        :result.error.message
      setError(message)
      return
    }

    if(authMode==='signup'&&!result.data.session){
      localStorage.setItem('pieceview_pending_verification',normalizedEmail)
      setAuthStatus('sent')
      const sentEvent={id:`verification-${Date.now()}`,type:'verification',title:'Verification email sent',message:`Check ${normalizedEmail} to verify your account`,time:'Just now',read:false,route:'#/'}
      setNotifications(previous=>{const next=[sentEvent,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(next));return next})
      setAuthOpen(false)
      setPassword('')
      setConfirmPassword('')
      return
    }

    setAuthOpen(false)
    setPassword('')
    setConfirmPassword('')
    setNotice(authMode==='login'?'Signed in successfully':'Account created successfully')
    if(window.location.hash.startsWith('#/auth/'))navigate('#/dashboard/overview')
  }

  const openAuth=(mode:'login'|'signup')=>{setAuthMode(mode);setError('');setAuthOpen(true);window.location.hash=`#/auth/${mode}`}
  const closeAuth=()=>{setAuthOpen(false);if(window.location.hash.startsWith('#/auth/'))window.location.hash='#/'}

  if(passwordResetRoute)return <AuthModal close={()=>{window.location.pathname='/'} } submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} authMode='reset' setAuthMode={setAuthMode} loading={authLoading}/>

  const totalCartCount = cart.reduce((total, item) => total + (item.quantity || 1), 0)
  const publicCustomerRoute=hash.startsWith('#/shop')||hash.startsWith('#/cart')||hash.startsWith('#/wishlist')||hash.startsWith('#/checkout')||hash.startsWith('#/payment/verify')||hash.startsWith('#/support')||hash.startsWith('#/shipping')||hash.startsWith('#/returns')||hash.startsWith('#/privacy')
  if(publicCustomerRoute)return <><CustomerPage route={hash} cart={cart} setCart={setCart} setOrders={setOrders} setNotifications={setNotifications} wishlist={wishlist} setWishlist={setWishlist} setNotice={setNotice} openAuth={openAuth} signedIn={signedIn} currentUser={currentUser} authReady={authReady} catalogProducts={catalogProducts} catalogLoading={catalogLoading} catalogError={catalogError}/><MovableCartBag cartCount={totalCartCount} onOpen={()=>setMiniCartOpen(true)} /><MiniCartDrawer isOpen={miniCartOpen} onClose={()=>setMiniCartOpen(false)} cart={cart} setCart={setCart} productList={catalogProducts} setNotice={setNotice}/></>

  const admin=window.location.pathname.replace(/\/$/, '')==='/admin'||hash==='#/admin'
  if(admin){if(!signedIn)return <AdminPasswordLogin/>;if(adminRoleLoading)return <AdminAccessLoading/>;if(!isAdmin)return <AdminAccessDenied denied error={adminRoleError}/>;return <AdminPage user={currentUser}/>}

  if(!dashboard) return <><Landing openAuth={openAuth} catalogProducts={catalogProducts} catalogLoading={catalogLoading} catalogError={catalogError} signedIn={signedIn} currentUser={currentUser} authReady={authReady} cartCount={totalCartCount} wishlistCount={wishlist.length}/>{authOpen&&<AuthModal close={closeAuth} submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} authMode={authMode} setAuthMode={setAuthMode} loading={authLoading} />}{authStatus&&<VerificationStatus status={authStatus} email={email} close={()=>setAuthStatus(null)} />}<MovableCartBag cartCount={totalCartCount} onOpen={()=>setMiniCartOpen(true)} /><MiniCartDrawer isOpen={miniCartOpen} onClose={()=>setMiniCartOpen(false)} cart={cart} setCart={setCart} productList={catalogProducts} setNotice={setNotice}/></>

  const go=(name:string)=>navigate(`#/dashboard/${name}`)

  return <div className="app-shell">
    <aside id="customer-navigation" className={`sidebar ${menuOpen?'open':''}`}><button type="button" className="mobile-close" aria-label="Close customer navigation" onClick={()=>setMenuOpen(false)}><X size={20}/></button><button className="brand" onClick={()=>go('overview')}><BrandMark /><strong>PIECE VIEW</strong></button><nav><p>My Piece View</p><button className={route==='overview'?'active':''} onClick={()=>go('overview')}><LayoutDashboard/>Overview</button><button className={route==='orders'?'active':''} onClick={()=>go('orders')}><ShoppingBag/>My orders</button><button className={route==='tracking'?'active':''} onClick={()=>go('tracking')}><Package size={18}/>Track order</button><button className={route==='wishlist'?'active':''} onClick={()=>go('wishlist')}><Heart size={18}/>Wishlist</button><button className={route==='addresses'?'active':''} onClick={()=>go('addresses')}><MapPin size={18}/>Saved addresses</button><p>Account</p><button className={route==='account'?'active':''} onClick={()=>go('account')}><Settings/>My account</button><button className={route==='settings'?'active':''} onClick={()=>go('settings')}><Settings/>Preferences</button><button className={route==='support'?'active':''} onClick={()=>navigate('#/support')}><CircleHelp/>Support</button><button className={route==='returns'?'active':''} onClick={()=>navigate('#/returns')}><RotateCcw size={18}/>Returns</button>{isAdmin&&<button className={hash==='#/admin'?'active':''} onClick={()=>navigate('#/admin')}>Admin panel</button>}</nav><div className="sidebar-footer"><div className="profile-avatar">{signedIn&&currentUser?(currentUser.name.split(' ').map((n:string)=>n[0]).join('').slice(0,2).toUpperCase()):'?'}</div><div><strong>{signedIn&&currentUser?currentUser.name:'Guest user'}</strong><span>{signedIn&&currentUser?currentUser.email:'Not signed in'}</span></div><button onClick={async()=>{if(signedIn&&supabase){await supabase.auth.signOut();setNotice('Signed out')}else setAuthOpen(true)}}>{signedIn?<LogOut/>:<ChevronRight/>}</button></div></aside>{menuOpen&&<button type="button" className="menu-backdrop" aria-label="Close customer navigation" onClick={()=>setMenuOpen(false)}/>}<main className="dashboard-main"><header className="topbar"><button type="button" className="menu-button" aria-label="Open customer navigation" aria-expanded={menuOpen} aria-controls="customer-navigation" onClick={()=>setMenuOpen(true)}><Menu/></button><label className="search"><Search/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search account activity..."/></label><div className="top-actions"><div className="notification-wrap"><button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={()=>setNotificationsOpen(open=>!open)}><Bell/>{notifications.some(item=>!item.read)&&<span className="notification-dot"/>}</button>{notificationsOpen&&<section className="notification-panel" role="dialog" aria-label="Customer notifications"><header><h2>Notifications</h2><button onClick={()=>{const read=notifications.map(item=>({...item,read:true}));setNotifications(read);localStorage.setItem('pieceview_notifications',JSON.stringify(read));setNotificationsOpen(false)}}>Mark all read</button></header><div>{notifications.length?notifications.map(item=><button className={`notification-row ${item.read?'read':''}`} key={item.id} onClick={()=>{const read=notifications.map(row=>row.id===item.id?{...row,read:true}:row);setNotifications(read);localStorage.setItem('pieceview_notifications',JSON.stringify(read));if(item.route)navigate(item.route);setNotificationsOpen(false)}}><span className="notification-symbol">{item.type==='order'?'₦':item.type==='address'?'⌖':item.type==='verification'?'✓':'•'}</span><div><strong>{item.title}</strong><p>{item.message}</p><time>{item.time}</time></div></button>):<p className="notification-empty">No new activity yet.</p>}</div></section>}</div><button className="landing-return" onClick={()=>navigate('#/')} >Storefront</button><button className="signin-button" onClick={()=>signedIn?setNotice('Account menu opened'):setAuthOpen(true)}>{signedIn?'My account':'Sign in'}</button></div></header>
      <div className="dashboard-content"><div className="page-heading"><div><p className="eyebrow">PIECE VIEW / {routeTitle[route]?.toUpperCase()}</p><h1>{routeTitle[route]}</h1></div></div>
        {route==='overview'&&<CustomerOverview user={currentUser} cartCount={cart.length} wishlistCount={wishlist.length} orderCount={orders.length} go={go}/>}
        {route==='orders'&&<MyOrders items={orders}/>}
        {route==='tracking'&&<TrackingPage orders={orders}/>}
        {route==='wishlist'&&<WishlistDashboard wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} setNotice={setNotice} products={catalogProducts}/>}
        {route==='addresses'&&<AddressPage addresses={addresses} setAddresses={setAddresses} setNotifications={setNotifications}/>}
        {(route==='account'||route==='settings')&&<AccountPage user={currentUser} setNotice={setNotice} setNotifications={setNotifications}/>}
        {route==='help'&&<HelpPage setNotice={setNotice}/>} 
        {route==='returns'&&<PolicyPage kind='returns'/>}
        {route==='shipping'&&<PolicyPage kind='shipping'/>}
      </div></main>{authOpen&&<AuthModal close={()=>setAuthOpen(false)} submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} authMode={authMode} setAuthMode={setAuthMode} loading={authLoading} />}{authStatus&&<VerificationStatus status={authStatus} email={email} close={()=>setAuthStatus(null)} />} {notice&&<div className="toast" role="status">✓ {notice}<button onClick={()=>setNotice('')}><X/></button></div>}</div>
}

function CustomerOverview({user,cartCount,wishlistCount,orderCount,go}:{user:{name:string,email:string}|null,cartCount:number,wishlistCount:number,orderCount:number,go:(s:string)=>void}){return <section className="customer-summary"><article><span>Welcome back</span><strong>{user?.name||'Guest customer'}</strong><small>{user?.email||'Sign in to manage your account'}</small></article><article><span>Cart items</span><strong>{cartCount}</strong><button onClick={()=>navigate('#/cart')}>View cart</button></article><article><span>Wishlist</span><strong>{wishlistCount}</strong><button onClick={()=>go('wishlist')}>View wishlist</button></article><article><span>Orders</span><strong>{orderCount}</strong><button onClick={()=>go('orders')}>View orders</button></article></section>}

function MyOrders({items}:{items:any[]}){return <><section className="customer-order-summary"><article><span>Active orders</span><strong>{items.filter(item=>item.status==='Pending').length}</strong></article><article><span>Completed</span><strong>{items.filter(item=>item.status==='Completed').length}</strong></article><article><span>Total recorded</span><strong>{items.length}</strong></article></section>{items.length?<section className="admin-table"><h2>My order history</h2>{items.map(order=><div className="admin-table-row" key={order.id}><strong>{order.id}</strong><span>{order.items?.length||0} items · {order.payment}</span><b>₦{order.total?.toLocaleString('en-NG')}</b></div>)}</section>:<EmptyState title="No orders yet" copy="Your completed purchases and active orders will appear here." action="Shop collection" onAction={()=>navigate('#/shop')}/>}</>}


function WishlistDashboard({wishlist,setWishlist,cart,setCart,setNotice,products}:{wishlist:string[],setWishlist:(items:string[])=>void,cart:any[],setCart:(items:any[])=>void,setNotice:(s:string)=>void,products:CatalogProduct[]}){const saved=products.filter(product=>product.active!==false&&wishlist.includes(product.name));const add=(product:CatalogProduct)=>{const existing=cart.find(item=>item.name===product.name);const quantity=existing?.quantity||0;const purchaseLimit=Math.min(product.stock_quantity??0,20);if(quantity>=purchaseLimit){setNotice(quantity?'You have reached the purchase limit for this piece':'That piece is out of stock');return}const next=existing?cart.map(item=>item.name===product.name?{...item,quantity:quantity+1}:item):[...cart,{...product,quantity:1}];setCart(next);localStorage.setItem('pieceview_cart',JSON.stringify(next));setNotice(product.name+' added to cart')};return saved.length?<section className="customer-product-grid">{saved.map(product=><article className="customer-product" key={product.id||product.name}><div><img src={product.image} alt={product.name}/><button className="remove-wishlist" onClick={()=>{const next=wishlist.filter(name=>name!==product.name);setWishlist(next);localStorage.setItem('pieceview_wishlist',JSON.stringify(next))}}>Remove</button></div><h3><button className="product-title-link" onClick={()=>navigate('#/shop/product/'+(product.id??encodeURIComponent(product.name)))}>{product.name}</button></h3><p>{[product.type,product.texture,product.length].filter(Boolean).join(' | ')}</p><CatalogPrice product={product}/><CatalogStock product={product}/><button onClick={()=>add(product)} disabled={(product.stock_quantity??0)<=0}>Add to cart</button></article>)}</section>:<EmptyState title="Your wishlist is empty" copy="Save pieces you love so you can find them easily later." action="Shop collection" onAction={()=>navigate('#/shop')}/>}

function AddressPage({addresses,setAddresses,setNotifications}:{addresses:any[],setAddresses:(items:any[])=>void,setNotifications:(updater:any)=>void}){const [label,setLabel]=useState('');const [address,setAddress]=useState('');const [phone,setPhone]=useState('');const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!label.trim()||!address.trim()||!supabase)return;const {data:{user}}=await supabase.auth.getUser();if(!user)return;const {data,error}=await supabase.from('customer_addresses').insert({user_id:user.id,label:label.trim(),address:address.trim(),phone:phone.trim()}).select('*').single();if(error)return;const saved={id:data.id,label:data.label,address:data.address,phone:data.phone||''};const next=[saved,...addresses];setAddresses(next);const addressEvent={id:`address-${Date.now()}`,type:'address',title:'Address saved',message:`${saved.label} was added to your account`,time:'Just now',read:false,route:'#/dashboard/addresses'};setNotifications((previous:any[])=>{const updated=[addressEvent,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(updated));return updated});localStorage.setItem('pieceview_addresses',JSON.stringify(next));setLabel('');setAddress('');setPhone('')};return <section className="address-layout"><form onSubmit={submit}><h2>Add delivery address</h2><label>Address label<input value={label} onChange={event=>setLabel(event.target.value)} placeholder="Home or office"/></label><label>Full address<textarea value={address} onChange={event=>setAddress(event.target.value)} placeholder="Street, city, state"/></label><label>Phone number<input value={phone} onChange={event=>setPhone(event.target.value)} placeholder="+234"/></label><button type="submit">Save address</button></form><div className="saved-addresses"><h2>Saved addresses</h2>{addresses.map(item=><article key={item.id}><strong>{item.label}</strong><p>{item.address}</p><small>{item.phone}</small><button onClick={async()=>{if(supabase)await supabase.from('customer_addresses').delete().eq('id',item.id);const next=addresses.filter(address=>address.id!==item.id);setAddresses(next);localStorage.setItem('pieceview_addresses',JSON.stringify(next))}}>Remove</button></article>)}{!addresses.length&&<p className="admin-empty">No saved addresses.</p>}</div></section>}

function AccountPage({user,setNotice,setNotifications}:{user:{name:string,email:string}|null,setNotice:(s:string)=>void,setNotifications:(updater:any)=>void}){const [fullName,setFullName]=useState(user?.name||'');const [marketing,setMarketing]=useState(true);const saveProfile=async(event:React.FormEvent)=>{event.preventDefault();if(supabase&&fullName.trim()){const {data:{user}}=await supabase.auth.getUser();if(!user)return setNotice('Sign in to update your profile');const {error}=await supabase.auth.updateUser({data:{full_name:fullName.trim()}});if(error)return setNotice(error.message);const {error:profileError}=await supabase.from('profiles').update({full_name:fullName.trim(),marketing_preferences:{updates:marketing}}).eq('id',user.id);if(profileError)return setNotice(profileError.message)}localStorage.setItem('pieceview_profile',JSON.stringify({fullName,marketing}));const profileEvent={id:`profile-${Date.now()}`,type:'account',title:'Profile updated',message:'Your account preferences were saved',time:'Just now',read:false,route:'#/dashboard/account'};setNotifications((previous:any[])=>{const updated=[profileEvent,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(updated));return updated});setNotice('Profile preferences saved')};return <section className="account-page"><form onSubmit={saveProfile}><h2>Profile information</h2><label>Full name<input value={fullName} onChange={event=>setFullName(event.target.value)}/></label><label>Email address<input type="email" value={user?.email||''} disabled/></label><label className="preference-row"><input type="checkbox" checked={marketing} onChange={event=>setMarketing(event.target.checked)}/> Send order and promotional updates</label><button type="submit">Save changes</button></form><article><h2>Account security</h2><p>Use a strong password and confirm it before making changes.</p><button onClick={()=>navigate('#/auth/forgot')}>Reset password</button></article></section>}

function EmptyState({title,copy,action,onAction}:{title:string,copy:string,action:string,onAction:()=>void}){return <section className="empty-state"><h2>{title}</h2><p>{copy}</p><button onClick={onAction}>{action}</button></section>}

function PolicyPage({kind}:{kind:'returns'|'shipping'|'privacy'}){const policies={returns:{title:'Returns & refunds',sections:[{heading:'Return window',body:'Unopened pieces may be returned within 7 days of delivery. The 7-day window starts from the confirmed delivery date shown in your order tracking.'},
{heading:'Eligibility',body:'Only unworn, unaltered pieces in original packaging are eligible. Lace frontals that have been cut, custom-sized pieces, and any item showing signs of wear or styling cannot be returned.'},
{heading:'How to request',body:'Sign in to your account, go to My orders, and select the item you wish to return. Our team will review your request within 2 business days and send return instructions by email.'},
{heading:'Refunds',body:'Approved refunds are issued to your original payment method within 5–10 business days of us receiving and inspecting the returned item. Delivery fees are non-refundable.'}]},
shipping:{title:'Shipping & delivery',sections:[{heading:'Lagos delivery',body:'Standard Lagos delivery takes 24–48 hours after dispatch. Same-day delivery may be available on select orders placed before noon — contact us to confirm availability.'},
{heading:'Nationwide delivery',body:'Orders to other states in Nigeria typically arrive within 2–5 business days depending on the carrier and location. Remote areas may take slightly longer.'},
{heading:'Dispatch timeline',body:'Orders are dispatched after payment is confirmed. Pay on delivery orders are dispatched once confirmed by our team, usually within 24 hours of order placement.'},
{heading:'Delivery fee',body:'A flat delivery fee of ₦2,500 applies to all orders. The fee is confirmed at dispatch and covers standard door delivery. Additional charges may apply for very remote locations.'}]},
privacy:{title:'Privacy policy',sections:[{heading:'What we collect',body:'We collect your name, email address, delivery address, and order history when you create an account or place an order. We also collect session data to keep you signed in securely.'},
{heading:'How we use it',body:'Your information is used to process purchases, deliver orders, provide customer support, prevent fraud, and send account and order notifications you have opted into.'},
{heading:'Marketing emails',body:'If you subscribe to the Piece View newsletter, we use your email to send updates about new arrivals and collections. You can unsubscribe at any time using the link in any email.'},
{heading:'Your data',body:'We do not sell your personal information. Data is stored securely using Supabase. You may request deletion of your account and associated data by contacting us.'}]}}[kind]
return <main className="policy-page"><section><p className="landing-eyebrow">PIECE VIEW</p><h1>{policies.title}</h1>{policies.sections.map(s=><div className="policy-section" key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></div>)}<button onClick={()=>navigate('#/')}>Return to store</button></section></main>}

export function MiniCartDrawer({
  isOpen,
  onClose,
  cart,
  setCart,
  productList,
  setNotice,
}: {
  isOpen: boolean
  onClose: () => void
  cart: any[]
  setCart: (items: any[]) => void
  productList: CatalogProduct[]
  setNotice: (msg: string) => void
}) {
  const persist = (key: string, next: any[]) => localStorage.setItem(key, JSON.stringify(next))
  const subtotal = cart.reduce((total, item) => {
    const unitPrice = item.price ?? (productList.find(p => p.name === item.name)?.price || 0)
    return total + unitPrice * (item.quantity || 1)
  }, 0)

  const freeShippingThreshold = 100000
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal)

  if (!isOpen) return null

  return (
    <>
      <div className="mini-cart-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="mini-cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag drawer">
        <header className="mini-cart-header">
          <h2>Your Bag ({cart.reduce((t, i) => t + (i.quantity || 1), 0)})</h2>
          <button type="button" className="mini-cart-close-btn" onClick={onClose} aria-label="Close cart drawer">
            <X size={20} />
          </button>
        </header>

        <div className="mini-cart-perks-bar">
          {remainingForFreeShipping > 0 ? (
            <span>Add <strong>₦{remainingForFreeShipping.toLocaleString('en-NG')}</strong> more for Free Lagos Delivery!</span>
          ) : (
            <span>✓ You unlocked <strong>Free Lagos Express Delivery</strong>!</span>
          )}
        </div>

        <div className="mini-cart-body">
          {cart.length === 0 ? (
            <div className="mini-cart-empty">
              <ShoppingBag size={38} strokeWidth={1.5} color="#858c7e" />
              <h3>Your bag is empty</h3>
              <p>Discover our signature hair pieces and effortless styles.</p>
              <button
                type="button"
                className="mini-cart-checkout-btn"
                onClick={() => { onClose(); navigate('#/shop') }}
              >
                Shop Collection
              </button>
            </div>
          ) : (
            cart.map(item => {
              const liveProduct = productList.find(p => p.name === item.name)
              const unitPrice = item.price ?? (liveProduct?.price || 0)
              const maxStock = Math.min(liveProduct?.stock_quantity ?? 20, 20)

              return (
                <article className="mini-cart-item" key={item.cartKey || item.name}>
                  <img src={item.image || liveProduct?.image} alt={item.name} />
                  <div className="mini-cart-item-details">
                    <h4>{item.name}</h4>
                    {item.customOptions && (
                      <p className="mini-cart-item-options">
                        {item.customOptions.capSize?.split(' ')[0]} · {item.customOptions.density?.split(' ')[0]} · {item.customOptions.laceType?.includes('Brown') ? 'Brown Lace' : 'HD Lace'}
                      </p>
                    )}
                    <span className="mini-cart-item-price">
                      ₦{(unitPrice * (item.quantity || 1)).toLocaleString('en-NG')}
                    </span>
                  </div>
                  <div className="mini-cart-item-actions">
                    <div className="mini-cart-qty-ctrl">
                      <button
                        type="button"
                        onClick={() => {
                          const next = cart.map(row => (row.cartKey || row.name) === (item.cartKey || item.name)
                            ? { ...row, quantity: Math.max(1, (row.quantity || 1) - 1) }
                            : row)
                          setCart(next)
                          persist('pieceview_cart', next)
                        }}
                      >
                        −
                      </button>
                      <span>{item.quantity || 1}</span>
                      <button
                        type="button"
                        disabled={(item.quantity || 1) >= maxStock}
                        onClick={() => {
                          if ((item.quantity || 1) >= maxStock) {
                            setNotice('Stock limit reached for this item')
                            return
                          }
                          const next = cart.map(row => (row.cartKey || row.name) === (item.cartKey || item.name)
                            ? { ...row, quantity: (row.quantity || 1) + 1 }
                            : row)
                          setCart(next)
                          persist('pieceview_cart', next)
                        }}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="mini-cart-remove-btn"
                      onClick={() => {
                        const next = cart.filter(row => (row.cartKey || row.name) !== (item.cartKey || item.name))
                        setCart(next)
                        persist('pieceview_cart', next)
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>

        {cart.length > 0 && (
          <footer className="mini-cart-footer">
            <div className="mini-cart-subtotal-row">
              <span>Subtotal</span>
              <strong>₦{subtotal.toLocaleString('en-NG')}</strong>
            </div>
            <button
              type="button"
              className="mini-cart-checkout-btn"
              onClick={() => { onClose(); navigate('#/checkout') }}
            >
              Checkout Now · ₦{subtotal.toLocaleString('en-NG')}
            </button>
            <button
              type="button"
              className="mini-cart-view-btn"
              onClick={() => { onClose(); navigate('#/cart') }}
            >
              View Full Cart
            </button>
          </footer>
        )}
      </aside>
    </>
  )
}

function ProductDetail({
  product,
  saved,
  onSave,
  onAdd,
}: {
  product: CatalogProduct
  saved: boolean
  onSave: () => void
  onAdd: (customizedItem: any) => void
}) {
  const [activeTab, setActiveTab] = useState<'details' | 'construction' | 'reviews'>('details')
  const [activeImg, setActiveImg] = useState(product.image)
  const [capSize, setCapSize] = useState('Medium (21.5" - 22.5")')
  const [density, setDensity] = useState('180% (Signature Fullness)')
  const [laceType, setLaceType] = useState('Ultra HD Swiss Lace')

  const extraDensityCost = density.includes('210%') ? 15000 : 0
  const effectivePrice = product.price + extraDensityCost

  const galleryImages = [
    product.image,
    '/hair/hd-lace.jpg',
    '/hair/silk-bob.jpg',
    '/hair/soft-layers.jpg',
  ].filter(Boolean)

  const storeSettings = getStoreSettings()
  const cleanPhone = storeSettings.whatsappNumber.replace(/[^0-9]/g, '') || '2348000000000'

  const whatsappMessage = encodeURIComponent(
    `Hello Piece View, I am interested in ordering: "${product.name}"\n` +
    `• Cap Size: ${capSize}\n` +
    `• Density: ${density}\n` +
    `• Lace: ${laceType}\n` +
    `• Total: ₦${effectivePrice.toLocaleString('en-NG')}\n` +
    `Please confirm dispatch availability.`
  )

  const handleAdd = () => {
    onAdd({
      ...product,
      price: effectivePrice,
      customOptions: {
        capSize,
        density,
        laceType,
      },
    })
  }

  return (
    <section className="product-detail">
      <button className="product-detail-back" onClick={() => navigate('#/shop')}>
        ← Back to the collection
      </button>

      <div className="product-detail-layout">
        <div className="product-gallery-column">
          <div className="product-detail-image">
            <img src={activeImg} alt={product.name} />
            {product.tag && <span>{product.tag}</span>}
          </div>
          <div className="product-thumbnails">
            {galleryImages.map((img, i) => (
              <button
                type="button"
                key={i}
                className={`product-thumb ${activeImg === img ? 'active' : ''}`}
                onClick={() => setActiveImg(img)}
                aria-label={`View angle ${i + 1}`}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="product-detail-info">
          <p className="landing-eyebrow">{product.category || 'PIECE VIEW COLLECTION'}</p>
          <h1>{product.name}</h1>

          <div className="product-rating-row">
            <div className="stars-cluster">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="#e6923c" color="#e6923c" />
              ))}
            </div>
            <strong>4.9</strong>
            <span>(42 verified client reviews)</span>
          </div>

          <p className="product-detail-description">
            {[product.type, product.texture, product.length].filter(Boolean).join(' · ') ||
              'A carefully selected Piece View style, chosen for a natural finish and effortless wear.'}
          </p>

          <div className="product-detail-price-box">
            <div className="catalog-price">
              <strong>₦{effectivePrice.toLocaleString('en-NG')}</strong>
              {extraDensityCost > 0 && <small style={{ marginLeft: '8px', color: '#b66a54', fontWeight: 600, fontSize: '11px' }}>(Includes +₦15,000 for 210% Density)</small>}
            </div>
          </div>
          <CatalogStock product={product} />

          {/* Delivery Countdown Ticker */}
          <div className="delivery-countdown-banner">
            <Clock size={16} className="delivery-countdown-icon" />
            <span>
              Order within the next <strong>2 hrs 45 mins</strong> for Lagos dispatch tomorrow morning!
            </span>
          </div>

          {/* Wig Customization Controls */}
          <div className="wig-customization-box">
            <div className="custom-option-group">
              <div className="custom-option-header">
                <strong>Cap Size</strong>
                <span>{capSize}</span>
              </div>
              <div className="custom-option-pills">
                {['Small (21" - 21.5")', 'Medium (21.5" - 22.5")', 'Large (22.5" - 23.5")'].map(size => (
                  <button
                    type="button"
                    key={size}
                    className={`option-pill-btn ${capSize === size ? 'active' : ''}`}
                    onClick={() => setCapSize(size)}
                  >
                    {size.split(' ')[0]} <small>({size.match(/\((.+)\)/)?.[1]})</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-option-group">
              <div className="custom-option-header">
                <strong>Hair Density</strong>
                <span>{density}</span>
              </div>
              <div className="custom-option-pills">
                {[
                  { label: '150% (Natural Light)', extra: 0 },
                  { label: '180% (Signature Fullness)', extra: 0 },
                  { label: '210% (Ultra Glam)', extra: 15000 },
                ].map(opt => (
                  <button
                    type="button"
                    key={opt.label}
                    className={`option-pill-btn ${density.startsWith(opt.label.split(' ')[0]) ? 'active' : ''}`}
                    onClick={() => setDensity(opt.label)}
                  >
                    {opt.label.split(' ')[0]}
                    {opt.extra > 0 && <span className="pill-extra">+₦15,000</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-option-group">
              <div className="custom-option-header">
                <strong>Lace Specification</strong>
                <span>{laceType}</span>
              </div>
              <div className="custom-option-pills">
                {['Ultra HD Swiss Lace', 'Medium Brown HD Lace'].map(lace => (
                  <button
                    type="button"
                    key={lace}
                    className={`option-pill-btn ${laceType === lace ? 'active' : ''}`}
                    onClick={() => setLaceType(lace)}
                  >
                    {lace}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="product-detail-stock">
            {(product.stock_quantity ?? 0) > 0
              ? `${product.stock_quantity} available now · Ready to dispatch`
              : 'Currently out of stock'}
          </p>

          <div className="product-detail-actions">
            <button
              className="detail-add-cart-btn"
              onClick={handleAdd}
              disabled={(product.stock_quantity ?? 0) <= 0}
            >
              Add to cart
            </button>
            <button className={`detail-wishlist-btn ${saved ? 'saved' : ''}`} onClick={onSave}>
              <Heart size={16} fill={saved ? '#ef7356' : 'none'} color={saved ? '#ef7356' : 'currentColor'} />
              {saved ? 'Saved to wishlist' : 'Save to wishlist'}
            </button>
          </div>

          <a
            className="product-whatsapp-btn"
            href={`https://wa.me/${cleanPhone}?text=${whatsappMessage}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Order or inquire via WhatsApp"
          >
            <MessageCircle size={18} />
            <span>Order or Inquire via WhatsApp</span>
          </a>

          <div className="product-detail-policies">
            <p><strong>Lagos Dispatch</strong><span>Delivery within 24–48 hours</span></p>
            <p><strong>Payment Options</strong><span>Bank Transfer · Pay on Delivery · Paystack</span></p>
            <p><strong>Piece View Guarantee</strong><span>100% Virgin Hair · 7-day return window</span></p>
          </div>

          <div className="product-info-tabs">
            <div className="tab-buttons">
              <button
                type="button"
                className={activeTab === 'details' ? 'active' : ''}
                onClick={() => setActiveTab('details')}
              >
                Features
              </button>
              <button
                type="button"
                className={activeTab === 'construction' ? 'active' : ''}
                onClick={() => setActiveTab('construction')}
              >
                Lace & Cap Specs
              </button>
              <button
                type="button"
                className={activeTab === 'reviews' ? 'active' : ''}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews (42)
              </button>
            </div>

            <div className="tab-body">
              {activeTab === 'details' && (
                <div className="tab-pane">
                  <ul>
                    <li>100% Raw Virgin Human Hair with aligned cuticles.</li>
                    <li>Pre-plucked natural hairline with single knots at the front.</li>
                    <li>Can be bleached, dyed, permed, and heat-styled up to 230°C.</li>
                    <li>Holds curls and sleek bone-straight textures effortlessly.</li>
                  </ul>
                </div>
              )}
              {activeTab === 'construction' && (
                <div className="tab-pane">
                  <ul>
                    <li><strong>Lace Type:</strong> Ultra-thin Real HD Swiss Lace (melts into all skin tones).</li>
                    <li><strong>Cap Size:</strong> Custom fitted (Small 21", Medium 22.5", Large 23.5" with inner comb anchors).</li>
                    <li><strong>Density:</strong> Choice of 150%, 180% signature fullness, or 210% ultra-luxury.</li>
                    <li><strong>Elastic Band:</strong> Built-in removable band for 100% glueless installation.</li>
                  </ul>
                </div>
              )}
              {activeTab === 'reviews' && (
                <div className="tab-pane reviews-pane">
                  <article className="review-item">
                    <div className="review-header">
                      <strong>Amara K.</strong>
                      <span className="verified-badge">✓ Verified Buyer</span>
                      <div className="review-stars">★★★★★</div>
                    </div>
                    <p>"The HD lace literally disappeared onto my forehead without tint spray! Hair is silky with zero shedding. Definitely ordering again."</p>
                    <time>Lagos · 3 days ago</time>
                  </article>
                  <article className="review-item">
                    <div className="review-header">
                      <strong>Zainab B.</strong>
                      <span className="verified-badge">✓ Verified Buyer</span>
                      <div className="review-stars">★★★★★</div>
                    </div>
                    <p>"True to length and very full. Wore it to a wedding all weekend and received non-stop compliments."</p>
                    <time>Abuja · 1 week ago</time>
                  </article>
                  <article className="review-item">
                    <div className="review-header">
                      <strong>Folashade O.</strong>
                      <span className="verified-badge">✓ Verified Buyer</span>
                      <div className="review-stars">★★★★★</div>
                    </div>
                    <p>"Ordered via bank transfer and received delivery in Port Harcourt within 3 days. Beautiful packaging and smells clean!"</p>
                    <time>Port Harcourt · 2 weeks ago</time>
                  </article>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CustomerPage({route,cart,setCart,setOrders,setNotifications,wishlist,setWishlist,setNotice,openAuth,signedIn,currentUser,authReady,catalogProducts,catalogLoading,catalogError}:{route:string,cart:any[],setCart:(items:any[])=>void,setOrders:(items:any[])=>void,setNotifications:(updater:any)=>void,wishlist:string[],setWishlist:(items:string[])=>void,setNotice:(s:string)=>void,openAuth:(mode:'login'|'signup')=>void,signedIn:boolean,currentUser:{name:string,email:string}|null,authReady:boolean,catalogProducts:CatalogProduct[],catalogLoading:boolean,catalogError:string}){const [selectedCategory,setSelectedCategory]=useState('All');const [shopSearch,setShopSearch]=useState('');const [shopSort,setShopSort]=useState('featured');const persist=(key:string,next:any[])=>localStorage.setItem(key,JSON.stringify(next));const addToCart=(product:any)=>{const currentQuantity=cart.find(item=>item.name===product.name)?.quantity||0;const purchaseLimit=Math.min(product.stock_quantity??0,20);if(purchaseLimit<=currentQuantity)return setNotice(currentQuantity?'You have reached the purchase limit for this piece':'That piece is out of stock');const existing=cart.find(item=>item.name===product.name);const next=existing?cart.map(item=>item.name===product.name?{...item,quantity:(item.quantity||1)+1}:item):[...cart,{...product,quantity:1}];setCart(next);persist('pieceview_cart',next);setNotice(`${product.name} added to cart`) };const toggleWishlist=(product:any)=>{const next=wishlist.includes(product.name)?wishlist.filter(name=>name!==product.name):[...wishlist,product.name];setWishlist(next);persist('pieceview_wishlist',next);setNotice(wishlist.includes(product.name)?'Removed from wishlist':'Saved to wishlist')};const productList=catalogProducts.filter(product=>product.active!==false);const cartTotal=cart.reduce((total,item)=>total+(productList.find(product=>product.name===item.name)?.price??item.price)*(item.quantity||1),0);const visibleProducts=productList.filter(product=>selectedCategory==='All'||product.category===selectedCategory).filter(product=>[product.name,product.type,product.texture,product.length,product.category].filter(Boolean).join(' ').toLowerCase().includes(shopSearch.trim().toLowerCase())).sort((a,b)=>shopSort==='price-low'?a.price-b.price:shopSort==='price-high'?b.price-a.price:shopSort==='name'?a.name.localeCompare(b.name):0);const productRoute=route.match(/^#\/shop\/product\/(.+)$/);const productKey=productRoute?.[1]||'';const selectedProduct=productList.find(product=>String(product.id)===productKey||encodeURIComponent(product.name)===productKey);const unavailableCartItems=catalogLoading?[]:cart.filter(item=>{const liveProduct=productList.find(product=>product.name===item.name);return !liveProduct||(item.quantity||1)>Math.min(liveProduct.stock_quantity??0,20)});
if(route.startsWith('#/shop/product/'))return <main className="customer-store"><CustomerStoreHeader signedIn={signedIn} currentUser={currentUser} authReady={authReady} openAuth={openAuth} cartCount={cart.reduce((total,item)=>(total+(item.quantity||1)),0)} wishlistCount={wishlist.length}/>{catalogLoading?<p className="catalog-empty">Loading product...</p>:selectedProduct?<ProductDetail product={selectedProduct} saved={wishlist.includes(selectedProduct.name)} onSave={()=>toggleWishlist(selectedProduct)} onAdd={()=>addToCart(selectedProduct)}/>:<section className="customer-store-heading"><p className="landing-eyebrow">PIECE VIEW / SHOP</p><h1>We couldn’t find that piece</h1><button onClick={()=>navigate('#/shop')}>Back to the collection</button></section>}</main>
return <main className="customer-store">
<CustomerStoreHeader signedIn={signedIn} currentUser={currentUser} authReady={authReady} openAuth={openAuth} cartCount={cart.reduce((total,item)=>(total+(item.quantity||1)),0)} wishlistCount={wishlist.length}/>{route.startsWith('#/shop')&&<><section className="customer-store-heading"><p className="landing-eyebrow">THE PIECE VIEW EDIT</p><h1>Premium wigs & extensions</h1></section><nav className="customer-category-filters" aria-label="Filter products by category"><button type="button" className={selectedCategory==='All'?'active':''} aria-pressed={selectedCategory==='All'} onClick={()=>setSelectedCategory('All')}>All</button>{PRODUCT_CATEGORIES.map(category=><button type="button" key={category} className={selectedCategory===category?'active':''} aria-pressed={selectedCategory===category} onClick={()=>setSelectedCategory(category)}>{category}</button>)}</nav><div className="shop-toolbar"><label className="shop-search"><Search size={17}/><input type="search" value={shopSearch} onChange={event=>setShopSearch(event.target.value)} placeholder="Search styles, textures, lengths..." aria-label="Search products"/></label><label className="shop-sort"><span>Sort by</span><select value={shopSort} onChange={event=>setShopSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label><span className="shop-result-count">{visibleProducts.length} pieces</span></div>{catalogLoading?<p className="catalog-empty">Loading products...</p>:catalogError?<p className="catalog-empty" role="alert">Unable to load products: {catalogError}</p>:<section className="customer-product-grid">{visibleProducts.length?visibleProducts.map(product=><article className="customer-product" key={product.id||product.name}><div><img src={product.image} alt={product.name}/><span>{product.tag||product.category}</span><button className={wishlist.includes(product.name)?'wishlist-button active':'wishlist-button'} onClick={()=>toggleWishlist(product)}>{wishlist.includes(product.name)?'Saved':'Save'}</button></div><h3><button className="product-title-link" onClick={()=>navigate('#/shop/product/'+(product.id??encodeURIComponent(product.name)))}>{product.name}</button></h3><p>{[product.type,product.texture,product.length].filter(Boolean).join(' | ')}</p><CatalogPrice product={product}/><CatalogStock product={product}/><button onClick={()=>addToCart(product)} disabled={(product.stock_quantity??0)<=0}>Add to cart</button></article>):<p className="catalog-empty">No products in this category yet.</p>}</section>}</>}{route.startsWith('#/cart')&&<section className="cart-page"><div><p className="landing-eyebrow">YOUR BAG</p><h1>Shopping cart</h1>{unavailableCartItems.length>0&&<p className="cart-stock-warning" role="alert">Some pieces in your cart are unavailable or exceed current stock. Adjust or remove them before checkout.</p>}{cart.length?cart.map(item=><article className="cart-row" key={item.name}><img src={item.image} alt={item.name}/><div><h3>{item.name}</h3><p>{item.type}</p></div><strong>₦{((productList.find(product=>product.name===item.name)?.price??item.price)*(item.quantity||1)).toLocaleString('en-NG')}</strong><div className="quantity-control"><button onClick={()=>{const next=cart.map(row=>row.name===item.name?{...row,quantity:Math.max(1,(row.quantity||1)-1)}:row);setCart(next);persist('pieceview_cart',next)}}>−</button><span>{item.quantity||1}</span><button disabled={Math.min(productList.find(product=>product.name===item.name)?.stock_quantity??0,20)<=(item.quantity||1)} onClick={()=>{const stock=productList.find(product=>product.name===item.name)?.stock_quantity??0;if((item.quantity||1)>=Math.min(stock,20)){setNotice('You have reached the purchase limit for this piece');return}const next=cart.map(row=>row.name===item.name?{...row,quantity:(row.quantity||1)+1}:row);setCart(next);persist('pieceview_cart',next)}}>+</button></div><button className="cart-remove" onClick={()=>{const next=cart.filter(row=>row.name!==item.name);setCart(next);persist('pieceview_cart',next)}}>Remove</button></article>):<EmptyState title="Your cart is empty" copy="Explore the collection and add a piece to begin." action="Shop collection" onAction={()=>navigate('#/shop')}/>}</div>{cart.length?<aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>₦{cartTotal.toLocaleString('en-NG')}</strong></div><div><span>Delivery</span><strong>₦2,500</strong></div><div><span>Total</span><strong>₦{(cartTotal+2500).toLocaleString('en-NG')}</strong></div><button onClick={()=>navigate('#/checkout')}>Proceed to checkout</button></aside>:null}</section>}{route.startsWith('#/wishlist')&&<section className="policy-page customer-wishlist"><section><p className="landing-eyebrow">SAVED PIECES</p><h1>Your wishlist</h1>{wishlist.length?<div className="customer-product-grid">{productList.filter(product=>wishlist.includes(product.name)).map(product=><article className="customer-product" key={product.name}><div><img src={product.image} alt={product.name}/></div><h3><button className="product-title-link" onClick={()=>navigate('#/shop/product/'+(product.id??encodeURIComponent(product.name)))}>{product.name}</button></h3><CatalogPrice product={product}/><CatalogStock product={product}/><button onClick={()=>addToCart(product)} disabled={(product.stock_quantity??0)<=0}>Add to cart</button></article>)}</div>:<EmptyState title="Nothing saved yet" copy="Save pieces while browsing the collection." action="Browse pieces" onAction={()=>navigate('#/shop')}/>}</section></section>}{route.startsWith('#/payment/verify')&&<PaymentReturnPage route={route} setCart={setCart}/>} {route.startsWith('#/checkout')&&<CheckoutPage cart={cart} cartTotal={cartTotal} setOrders={setOrders} setNotifications={setNotifications} signedIn={signedIn} openAuth={openAuth} setCart={setCart} setNotice={setNotice} catalogProducts={catalogProducts} catalogLoading={catalogLoading} currentUser={currentUser}/>} {route.startsWith('#/support')&&<section className="support-page"><p className="landing-eyebrow">CUSTOMER SUPPORT</p><h1>How can we help?</h1><div className="support-grid"><article><span>Orders</span><h2>Track or change an order</h2><p>Review status and delivery updates.</p><button onClick={()=>navigate('#/dashboard/tracking')}>Track order</button></article><article><span>Delivery</span><h2>Shipping questions</h2><p>See delivery areas, timing, and fees.</p><button onClick={()=>navigate('#/shipping')}>Shipping policy</button></article><article><span>Returns</span><h2>Request a return</h2><p>Check eligibility and refund options.</p><button onClick={()=>navigate('#/returns')}>Returns policy</button></article></div></section>} {route.startsWith('#/shipping')&&<PolicyPage kind='shipping'/>} {route.startsWith('#/returns')&&<PolicyPage kind='returns'/>} {route.startsWith('#/privacy')&&<PolicyPage kind='privacy'/>}</main>}

function HelpPage({setNotice}:{setNotice:(s:string)=>void}){return <section className="help-grid">{['Managing orders','Shipping & delivery','Customer accounts','Payments & payouts'].map(item=><button key={item} onClick={()=>setNotice(`${item} article opened`)}><span><CircleHelp/></span><div><h2>{item}</h2><p>View setup guides and common answers</p></div><ChevronRight/></button>)}</section>}
function AuthModal({close,submit,email,setEmail,password,setPassword,error,name,setName,confirmPassword,setConfirmPassword,authMode,setAuthMode,loading}:{close:()=>void,submit:(e:React.FormEvent)=>void,email:string,setEmail:(s:string)=>void,password:string,setPassword:(s:string)=>void,error:string,name:string,setName:(s:string)=>void,confirmPassword:string,setConfirmPassword:(s:string)=>void,authMode:'login'|'signup'|'forgot'|'reset',setAuthMode:(m:'login'|'signup'|'forgot'|'reset')=>void,loading:boolean}){const forgot=authMode==='forgot';const reset=authMode==='reset';const signup=authMode==='signup';return <div className="modal-backdrop" onMouseDown={close}><section className="auth-modal" role="dialog" aria-modal="true" onMouseDown={event=>event.stopPropagation()}><button className="modal-close" type="button" onClick={close}><X/></button><div className="auth-brand"><BrandMark/><strong>PIECE VIEW</strong></div><h2>{forgot?'Reset your password':reset?'Choose a new password':signup?'Create your account':'Welcome back'}</h2><p>{forgot?'We will send a secure reset link to your email.':reset?'Enter and confirm your new password.':signup?'Join Piece View to save pieces and track orders.':'Sign in to continue.'}</p><form onSubmit={submit} noValidate>{!reset&&<label>Email address<input type="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@example.com"/></label>}{!forgot&&!reset&&<label>Password<input type="password" value={password} onChange={event=>setPassword(event.target.value)} placeholder="8+ characters"/></label>}{signup&&<><label>Name<input value={name} onChange={event=>setName(event.target.value)} placeholder="Your full name"/></label><label>Confirm password<input type="password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} placeholder="Repeat your password"/></label></>}{reset&&<><label>New password<input type="password" value={password} onChange={event=>setPassword(event.target.value)} placeholder="8+ characters"/></label><label>Confirm new password<input type="password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} placeholder="Repeat new password"/></label></>}<button className="submit-button" disabled={loading}>{loading?(forgot?'Sending...':reset?'Updating...':signup?'Creating account...':'Signing in...'):(forgot?'Send reset link':reset?'Update password':signup?'Sign up':'Sign in')}</button>{(authMode==='login'||authMode==='signup')&&<p className="toggle-auth">{authMode==='login'?<><button type="button" className="forgot-button" onClick={()=>setAuthMode('forgot')}>Forgot password?</button><span> New here? </span></>:<>Already have an account? </>}<button type="button" className="link" onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}>{authMode==='login'?'Sign up':'Sign in'}</button></p>}</form>{error&&<p className="form-error">{error}</p>}</section></div>}

function VerificationStatus({status,email,close}:{status:'sent'|'verified',email:string,close:()=>void}){const verified=status==='verified';return <div className="modal-backdrop" role="presentation"><section className="verification-status" role="dialog" aria-modal="true"><div className={`verification-icon ${verified?'verified':''}`}>{verified?<span>✓</span>:<BrandMark/>}</div><p className="landing-eyebrow">{verified?'EMAIL VERIFIED':'CHECK YOUR EMAIL'}</p><h2>{verified?'You’re verified':'Verification email sent'}</h2><p>{verified?'Your Piece View account is ready. Welcome to the collection.':`We sent a verification link to ${email||'your email address'}. Open it to activate your account.`}</p><button className="verification-primary" onClick={close}>{verified?'Continue':'Done'}</button>{!verified&&<button className="verification-secondary" onClick={()=>navigate('#/auth/login')}>Back to sign in</button>}</section></div>}

function AdminPasswordLogin(){const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [loading,setLoading]=useState(false);const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!email.trim()||!password)return setError('Enter the administrator email and password.');if(!supabase)return setError('Authentication is unavailable.');setLoading(true);setError('');const {error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});setLoading(false);if(error)setError(error.message)};return <main className="admin-password-page"><form className="admin-password-card" onSubmit={submit}><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>Administrator</h1><p>Sign in with an account granted the administrator role.</p><label>Email address<input type="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="Administrator email" autoFocus/></label><label>Password<input type="password" value={password} onChange={event=>setPassword(event.target.value)} placeholder="Administrator password"/></label>{error&&<p className="admin-password-error">{error}</p>}<button disabled={loading}>{loading?'Checking…':'Enter admin'} </button><button type="button" className="admin-password-back" onClick={()=>navigate('#/')}>Return to store</button></form></main>}

function AdminAccessLoading(){return <main className="admin-password-page"><section className="admin-password-card" role="status"><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>Checking access</h1><p>Verifying administrator permissions…</p></section></main>}

function AdminAccessDenied({denied=true,error=''}:{denied?:boolean,error?:string}){return <main className="admin-password-page"><section className="admin-password-card"><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>{denied?'Access denied':'Administrator'}</h1><p>{error?`Unable to verify administrator access: ${error}`:'This area is restricted to the authorized administrator account.'}</p><button onClick={()=>navigate('#/')}>Return to store</button></section></main>}

function AdminPage({user}:{user:{name:string,email:string}|null}){const [tab,setTab]=useState('overview');const [menuOpen,setMenuOpen]=useState(false);useEffect(()=>{if(!menuOpen)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false)};window.addEventListener('keydown',closeOnEscape);return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)}},[menuOpen]);const [profiles,setProfiles]=useState<any[]>([]);const [notes,setNotes]=useState<any[]>([]);const [orders,setOrders]=useState<any[]>([]);const [inventory,setInventory]=useState<any[]>([]);const [activity,setActivity]=useState<any[]>([]);const [customerActivity,setCustomerActivity]=useState<any[]>([]);const [selectedCustomer,setSelectedCustomer]=useState<any|null>(null);const [title,setTitle]=useState('');const [body,setBody]=useState('');const [message,setMessage]=useState('');const [customerDataError,setCustomerDataError]=useState('');const [adminPeriod,setAdminPeriod]=useState('Year');const registeredCustomers=profiles.filter(profile=>profile.role==='customer');useEffect(()=>{if(!supabase)return;const client=supabase;Promise.all([client.rpc('admin_list_customers'),client.from('admin_notes').select('*').order('created_at',{ascending:false}),client.from('admin_orders').select('*').order('created_at',{ascending:false}),client.from('catalog_products').select('*').order('created_at',{ascending:false}),client.from('admin_activity').select('*').order('created_at',{ascending:false}).limit(20),client.rpc('admin_list_customer_activity')]).then(([users,privateNotes,orderRows,stockRows,activityRows,customerActivityRows])=>{if(users.error)setCustomerDataError(users.error.message);else setProfiles(users.data||[]);if(customerActivityRows.error)setCustomerDataError(customerActivityRows.error.message);setNotes(privateNotes.data||[]);if(orderRows.error)setCustomerDataError(orderRows.error.message);else setOrders(orderRows.data||[]);if(stockRows.error)setMessage(stockRows.error.message);else setInventory((stockRows.data||[]).map(mapCatalogProduct));setActivity(activityRows.data||[]);setCustomerActivity(customerActivityRows.data||[])})},[]);useEffect(()=>{if(!supabase)return;const client=supabase;let active=true;const reload=async()=>{const [users,customerRows]=await Promise.all([client.rpc('admin_list_customers'),client.rpc('admin_list_customer_activity')]);if(!active)return;setCustomerDataError(users.error?.message||customerRows.error?.message||'');if(!users.error)setProfiles(users.data||[]);if(!customerRows.error)setCustomerActivity(customerRows.data||[])};reload();const interval=window.setInterval(reload,15000);const channel=client.channel('admin-live-customers').on('postgres_changes',{event:'*',schema:'public',table:'profiles'},reload).on('postgres_changes',{event:'INSERT',schema:'public',table:'admin_customer_activity'},reload).subscribe();return()=>{active=false;window.clearInterval(interval);client.removeChannel(channel)}},[]);const addNote=async(event:React.FormEvent)=>{event.preventDefault();if(!title.trim()||!body.trim())return setMessage('Add a title and message.');if(!supabase)return;const {data:{user:authUser}}=await supabase.auth.getUser();if(!authUser)return;const {error}=await supabase.from('admin_notes').insert({owner_id:authUser.id,title:title.trim(),body:body.trim()});if(error)setMessage(error.message);else{setTitle('');setBody('');setMessage('Private note saved');const {data}=await supabase.from('admin_notes').select('*').order('created_at',{ascending:false});setNotes(data||[])}};const tabs=[['overview','Overview'],['users','Users'],['analytics','Analytics'],['customers','Customers'],['orders','Orders'],['inventory','Products'],['marketing','Marketing'],['notes','Private notes'],['activity','Activity'],['settings','Settings']];return <main className="admin-page"><aside id="admin-navigation" className={`admin-sidebar ${menuOpen?'open':''}`}><button type="button" className="admin-mobile-close" aria-label="Close admin menu" onClick={()=>setMenuOpen(false)}><X/></button><div className="admin-brand"><BrandMark/><strong>PIECE VIEW</strong></div><span>Administrator</span><nav>{tabs.map(([key,label])=><button key={key} className={tab===key?'active':''} onClick={()=>{setTab(key);setMenuOpen(false)}}>{label}</button>)}</nav><button className="admin-logout" onClick={async()=>{if(supabase)await supabase.auth.signOut();navigate('#/')}}>Sign out</button></aside>{menuOpen&&<button type="button" className="admin-menu-backdrop" aria-label="Close admin menu" onClick={()=>setMenuOpen(false)}/>}<section className="admin-main"><header><button type="button" className="admin-header-menu" aria-label="Open admin menu" aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={()=>setMenuOpen(true)}><Menu/></button><div><p>ADMINISTRATION</p><h1>{tabs.find(item=>item[0]===tab)?.[1]}</h1></div><div className="admin-user"><span>{user?.name||'Administrator'}</span><small>{user?.email}</small></div></header>{customerDataError&&<p className="admin-message" role="alert">{customerDataError}</p>}{tab==='overview'&&<><section className="admin-stats"><article><span>Registered customers</span><strong>{registeredCustomers.length}</strong><small>Customer accounts</small></article><article><span>Orders</span><strong>{orders.length}</strong><small>Recorded transactions</small></article><article><span>Shop products</span><strong>{inventory.filter(item=>item.active!==false).length}</strong><small>Active catalog items</small></article><article><span>Private notes</span><strong>{notes.length}</strong><small>Admin-only records</small></article></section><section className="admin-panels"><article><h2>Recent users</h2>{profiles.slice(0,6).map(profile=><div className="admin-row" key={profile.id}><strong>{profile.full_name||profile.email}</strong><span>{profile.role}</span></div>)}{!profiles.length&&<p className="admin-empty">No registered users yet.</p>}</article><article><h2>Recent customer activity</h2>{customerActivity.slice(0,6).map(item=><div className="admin-row" key={item.id}><strong>{item.action}</strong><span>{item.actor_email||item.details||'Customer'}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{!customerActivity.length&&<p className="admin-empty">No live customer activity yet.</p>}</article></section></>} {tab==='users'&&<section className="admin-customer-layout"><div className="admin-table"><h2>Registered users</h2>{profiles.map(profile=><button className={`admin-customer-row ${selectedCustomer?.id===profile.id?'active':''}`} key={profile.id} onClick={()=>setSelectedCustomer(profile)}><strong>{profile.full_name||profile.email?.split('@')[0]||'No name'}</strong><span>{profile.email}</span><b>{profile.role}</b></button>)}{!profiles.length&&<p className="admin-empty">No registered users yet.</p>}</div>{selectedCustomer?<article className="admin-customer-detail"><h2>Customer details</h2><label>Full name<input value={selectedCustomer.full_name||''} onChange={event=>setSelectedCustomer({...selectedCustomer,full_name:event.target.value})}/></label><label>Email address<input type="email" value={selectedCustomer.email||''} onChange={event=>setSelectedCustomer({...selectedCustomer,email:event.target.value})}/></label><label>Phone number<input value={selectedCustomer.phone||''} onChange={event=>setSelectedCustomer({...selectedCustomer,phone:event.target.value})}/></label><label>Account role<select value={selectedCustomer.role||'customer'} onChange={event=>setSelectedCustomer({...selectedCustomer,role:event.target.value})}><option value="customer">Customer</option><option value="admin">Administrator</option></select></label><button onClick={async()=>{if(!supabase)return;const {error}=await supabase.from('profiles').update({full_name:selectedCustomer.full_name,email:selectedCustomer.email,phone:selectedCustomer.phone||null,role:selectedCustomer.role}).eq('id',selectedCustomer.id);if(error)setMessage(error.message);else{setProfiles(previous=>previous.map(profile=>profile.id===selectedCustomer.id?selectedCustomer:profile));setMessage('Customer details updated')}}}>Save customer</button>{message&&<p className="admin-message">{message}</p>}<h3>Recent customer activity</h3>{customerActivity.filter(item=>item.user_id===selectedCustomer.id).slice(0,12).map(item=><div className="admin-row" key={item.id}><strong>{item.action}</strong><span>{item.details}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{!customerActivity.some(item=>item.user_id===selectedCustomer.id)&&<p className="admin-empty">No activity recorded for this customer.</p>}</article>:<article className="admin-customer-detail"><h2>Customer details</h2><p className="admin-empty">Select a customer to view and edit details.</p></article>}</section>} {tab==='orders'&&<AdminOrders orders={orders} setOrders={setOrders} setInventory={setInventory} setMessage={setMessage}/>} {tab==='inventory'&&<AdminCatalog products={inventory} onProductsChange={setInventory} message={message} setMessage={setMessage}/>} {tab==='marketing'&&<MarketingAdmin/>} {tab==='notes'&&<section className="admin-note-layout"><form onSubmit={addNote}><h2>Add private note</h2><label>Title<input value={title} onChange={event=>setTitle(event.target.value)} placeholder="Internal title"/></label><label>Message<textarea value={body} onChange={event=>setBody(event.target.value)} placeholder="Sensitive information"/></label>{message&&<p className="admin-message">{message}</p>}<button type="submit">Save securely</button></form><div className="admin-notes"><h2>Private notes</h2>{notes.map(note=><article key={note.id}><strong>{note.title}</strong><p>{note.body}</p><time>{note.created_at?new Date(note.created_at).toLocaleString():''}</time></article>)}{!notes.length&&<p className="admin-empty">No private notes yet.</p>}</div></section>} {tab==='activity'&&<section className="admin-table"><h2>Recent activity</h2><div className="admin-activity-list">{customerActivity.map(item=><div className="admin-table-row" key={item.id}><strong>{item.action}</strong><span>{item.actor_email||'Customer'}</span><time>{item.details||''} · {item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{activity.map(item=><div className="admin-table-row" key={`admin-${item.id}`}><strong>{item.action}</strong><span>{item.actor_email||'System'}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}</div>{!customerActivity.length&&!activity.length&&<p className="admin-empty">No recent activity recorded.</p>}</section>} {tab==='analytics'&&<Suspense fallback={<p className="admin-empty" role="status">Loading analytics…</p>}><LazyAnalytics orders={orders} period={adminPeriod} setPeriod={setAdminPeriod}/></Suspense>} {tab==='customers'&&<section className="admin-table"><h2>Registered customers ({registeredCustomers.length})</h2>{registeredCustomers.map(profile=><div className="admin-table-row" key={profile.id}><strong>{profile.full_name||profile.email?.split('@')[0]||'Customer'}</strong><span>{profile.email}</span><time>{profile.role||'customer'} · {profile.created_at?new Date(profile.created_at).toLocaleDateString():''}</time></div>)}{!registeredCustomers.length&&<p className="admin-empty">No registered customers.</p>}</section>} {tab==='settings'&&<section className="admin-settings"><h2>Security settings</h2><dl><div><dt>Administrator account</dt><dd>{user?.email||'Role-based access'}</dd></div><div><dt>Admin route</dt><dd>/admin</dd></div><div><dt>Authentication</dt><dd>Supabase password login</dd></div><div><dt>Data protection</dt><dd>Row Level Security required</dd></div></dl></section>}</section></main>}

function MovableCartBag({ cartCount, onOpen }: { cartCount: number, onOpen: () => void }) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => {
    try {
      const saved = localStorage.getItem('pieceview_cart_bag_pos')
      if (saved) return JSON.parse(saved)
    } catch {
      localStorage.removeItem('pieceview_cart_bag_pos')
    }
    return null
  })
  const isDragging = useRef(false)
  const dragCoord = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 })
  const moved = useRef(false)

  const handleStart = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    dragCoord.current = {
      startX: clientX,
      startY: clientY,
      initialX: rect.left,
      initialY: rect.top,
    }
    isDragging.current = true
    moved.current = false
  }

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging.current) return
    const dx = clientX - dragCoord.current.startX
    const dy = clientY - dragCoord.current.startY
    if (Math.hypot(dx, dy) > 6) {
      moved.current = true
    }
    const maxX = Math.max(10, window.innerWidth - 64)
    const maxY = Math.max(10, window.innerHeight - 64)
    const nextX = Math.min(maxX, Math.max(10, dragCoord.current.initialX + dx))
    const nextY = Math.min(maxY, Math.max(10, dragCoord.current.initialY + dy))
    setPosition({ x: nextX, y: nextY })
  }

  const handleEnd = () => {
    if (!isDragging.current) return
    isDragging.current = false
    if (moved.current && position) {
      localStorage.setItem('pieceview_cart_bag_pos', JSON.stringify(position))
    }
  }

  const onTouchStart = (e: React.TouchEvent<HTMLButtonElement>) => {
    const touch = e.touches[0]
    handleStart(touch.clientX, touch.clientY, e.currentTarget)
  }
  const onTouchMove = (e: React.TouchEvent<HTMLButtonElement>) => {
    const touch = e.touches[0]
    handleMove(touch.clientX, touch.clientY)
  }
  const onTouchEnd = () => handleEnd()

  const onMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleStart(e.clientX, e.clientY, e.currentTarget)
    const onMouseMove = (ev: MouseEvent) => handleMove(ev.clientX, ev.clientY)
    const onMouseUp = () => {
      handleEnd()
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  const handleClick = (e: React.MouseEvent) => {
    if (moved.current) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    onOpen()
  }

  const style: React.CSSProperties = position
    ? { left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto' }
    : {}

  return (
    <button
      type="button"
      className="movable-cart-bag"
      style={style}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onClick={handleClick}
      aria-label={`Movable shopping cart with ${cartCount} items`}
      title="Shopping cart (drag to move anywhere)"
    >
      <ShoppingBag size={22} />
      {cartCount > 0 && <span className="movable-cart-badge">{cartCount}</span>}
    </button>
  )
}

function CustomerStoreHeader({
  signedIn,
  currentUser,
  authReady,
  openAuth,
  cartCount,
  wishlistCount,
}: {
  signedIn: boolean
  currentUser: { name: string; email: string } | null
  authReady: boolean
  openAuth: (mode: 'login' | 'signup') => void
  cartCount: number
  wishlistCount: number
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="customer-store-nav site-header">
      <div className="site-header-main">
        <button type="button" className="customer-brand" onClick={() => navigate('#/')}>
          <BrandMark />
          <strong>PIECE VIEW</strong>
        </button>

        <nav className="header-nav-desktop" aria-label="Store navigation">
          <button onClick={() => navigate('#/shop')}>Shop</button>
          <button onClick={() => { if (window.location.hash === '' || window.location.hash === '#/') document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}); else navigate('#/shop'); }}>Collection</button>
          <button onClick={navigateToAbout}>About</button>
          <button onClick={() => navigate('#/shipping')}>Shipping</button>
          <button onClick={() => navigate('#/returns')}>Returns</button>
          <button onClick={() => navigate('#/support')}>Support</button>
        </nav>

        <div className="customer-store-actions">
          {!authReady ? (
            <span className="account-session-status" role="status">Checking…</span>
          ) : signedIn && currentUser ? (
            <button
              type="button"
              className="store-account-status"
              onClick={() => navigate('#/dashboard/overview')}
              aria-label={`Signed in as ${currentUser.email || currentUser.name}`}
            >
              <span className="account-active-dot" />
              <span>
                <strong>{currentUser.name?.split(' ')[0] || 'Account'}</strong>
                <small>Signed in</small>
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="store-account-button"
              onClick={() => openAuth('login')}
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            className="header-icon-btn"
            onClick={() => navigate('#/wishlist')}
            aria-label={`Wishlist (${wishlistCount})`}
            title="Wishlist"
          >
            <Heart size={18} />
            {wishlistCount > 0 && <span className="header-badge">{wishlistCount}</span>}
          </button>

          <button
            type="button"
            className="header-bag-btn cart-btn"
            onClick={() => navigate('#/cart')}
            aria-label={`Shopping bag (${cartCount})`}
            title="Shopping cart"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="header-bag-badge">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="mobile-header-menu-toggle"
            onClick={() => setMobileMenuOpen(open => !open)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <nav className="header-mobile-strip" aria-label="Quick links">
        <button onClick={() => navigate('#/shop')}>Shop</button>
        <button onClick={() => { if (window.location.hash === '' || window.location.hash === '#/') document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}); else navigate('#/shop'); }}>Collection</button>
        <button onClick={navigateToAbout}>About</button>
        <button onClick={() => navigate('#/shipping')}>Shipping</button>
        <button onClick={() => navigate('#/returns')}>Returns</button>
        <button onClick={() => navigate('#/support')}>Support</button>
      </nav>

      {mobileMenuOpen && (
        <div className="header-mobile-dropdown">
          <div className="header-mobile-links">
            <button onClick={() => { navigate('#/shop'); setMobileMenuOpen(false); }}>Shop all pieces <ChevronRight size={16}/></button>
            <button onClick={() => { if (window.location.hash === '' || window.location.hash === '#/') document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}); else navigate('#/shop'); setMobileMenuOpen(false); }}>Featured collection <ChevronRight size={16}/></button>
            <button onClick={() => { navigateToAbout(); setMobileMenuOpen(false); }}>About our promise <ChevronRight size={16}/></button>
            <button onClick={() => { navigate('#/shipping'); setMobileMenuOpen(false); }}>Shipping & delivery <ChevronRight size={16}/></button>
            <button onClick={() => { navigate('#/returns'); setMobileMenuOpen(false); }}>Returns & refunds <ChevronRight size={16}/></button>
            <button onClick={() => { navigate('#/support'); setMobileMenuOpen(false); }}>Customer support <ChevronRight size={16}/></button>
            <button onClick={() => { navigate('#/dashboard/tracking'); setMobileMenuOpen(false); }}>Track order <ChevronRight size={16}/></button>
          </div>
          <div className="header-mobile-drawer-account">
            {signedIn && currentUser ? (
              <button onClick={() => { navigate('#/dashboard/overview'); setMobileMenuOpen(false); }}>
                <strong>Signed in as {currentUser.name || currentUser.email}</strong>
              </button>
            ) : (
              <div className="header-mobile-auth-pair">
                <button className="auth-btn-signin" onClick={() => { openAuth('login'); setMobileMenuOpen(false); }}>Sign in</button>
                <button className="auth-btn-signup" onClick={() => { openAuth('signup'); setMobileMenuOpen(false); }}>Sign up</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
function CatalogPrice({product}:{product:CatalogProduct}){const hasDiscount=product.oldPrice>product.price;return <span className="catalog-price"><strong>₦{product.price.toLocaleString('en-NG')}</strong>{hasDiscount&&<><del>₦{product.oldPrice.toLocaleString('en-NG')}</del><small>Sale</small></>}</span>}

function CatalogStock({product}:{product:CatalogProduct}){const inStock=(product.stock_quantity??0)>0;return <span className={`catalog-stock${inStock?'':' sold-out'}`}>{inStock?'In stock':'Sold out'}</span>}

export default App
