import { BrandMark } from './BrandMark'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Activity, BarChart3, Bell, ChevronRight, CircleHelp, Heart, LayoutDashboard, LogOut, MapPin, Megaphone, Menu, Package, RotateCcw, Search, Settings, Shield, ShoppingBag, SlidersHorizontal, StickyNote, UserRound, Users, X } from 'lucide-react'
import { mapCatalogProduct, type CatalogProduct } from './catalog'
import { getCartProductQuantity } from './commerce'
import { getCartItemKey } from './wigCustomization'
import type { CartItem } from './types'
import './AppNew.css'
import './AdminDesign.css'
import './CustomerDesign.css'
import './catalog-badges.css'
import './BrandPalette.css'
import './AccountSearch.css'
import { searchAccountActivity } from './accountSearch'
import './StoreAnimations.css'
import { supabase } from './lib/supabase'
import { AuthDialog, type AuthMode } from './storefront/AuthDialog'
import { CategoryIcon } from './storefront/categoryIcons'
import { readCatalogCache, writeCatalogCache } from './storefront/catalogCache'
import { StoreRoutes } from './storefront/StoreRoutes'
import './styles/theme.css'
import './storefront/storefront.css'
import './storefront/storefront-detail.css'
import './styles/console.css'

const LazyAnalytics = lazy(() => import('./Analytics').then(module => ({ default: module.Analytics })))
// Administration is a separate audience on a separate route. Splitting it keeps
// the catalogue tables, forms and charts out of the storefront's first download.
const LazyAdminCatalog = lazy(() =>
  import('./AdminCatalog').then(module => ({ default: module.AdminCatalog })),
)
const LazyAdminOrders = lazy(() =>
  import('./AdminOrders').then(module => ({ default: module.AdminOrders })),
)
const LazyMarketingAdmin = lazy(() =>
  import('./MarketingAdmin').then(module => ({ default: module.MarketingAdmin })),
)
const LazyTrackingPage = lazy(() =>
  import('./TrackingPage').then(module => ({ default: module.TrackingPage })),
)
// Read once: the cached catalogue is a sizeable object and both the state
// initialisers and the loader below need the same answer.
const cachedCatalog = readCatalogCache()

const routeTitle: Record<string,string> = { overview:'Overview', orders:'My orders', tracking:'Track order', wishlist:'Wishlist', addresses:'Saved addresses', account:'Account', transactions:'Transactions', collection:'Collection', settings:'Account settings', help:'Help center', returns:'Returns & refunds', shipping:'Shipping & delivery', support:'Customer support' }
const CHECKOUT_RETURN_KEY = 'pieceview_checkout_return'

function navigate(hash:string){ window.location.hash = hash }

function App(){
  const [hash,setHash]=useState(window.location.hash || '#/')
  const [menuOpen,setMenuOpen]=useState(false)
  useEffect(()=>{
    if(!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(element=>element.classList.add('is-revealed'))
      return
    }
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    },{rootMargin:'0px 0px -8% 0px',threshold:.12})
    const observe=()=>document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element))
    observe()
    const timer=window.setTimeout(observe,400)
    return()=>{window.clearTimeout(timer);observer.disconnect()}
  },[hash])
  useEffect(()=>{
    if(!menuOpen)return
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false)}
    window.addEventListener('keydown',closeOnEscape)
    return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)}
  },[menuOpen])
  const [authOpen,setAuthOpen]=useState(window.location.hash.startsWith('#/auth/'))
  const [authMode,setAuthMode]=useState<AuthMode>(window.location.hash==='#/auth/signup'?'signup':window.location.hash==='#/auth/forgot'?'forgot':window.location.hash==='#/auth/reset'?'reset':'login')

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
  const authReturnRef=useRef('#/')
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
  const [authStatus,setAuthStatus]=useState<'sent'|'verified'|null>(null)
  const [catalogProducts,setCatalogProducts]=useState<CatalogProduct[]>(()=>cachedCatalog||[])
  const [catalogLoading,setCatalogLoading]=useState(Boolean(supabase)&&!cachedCatalog)
  const [catalogError,setCatalogError]=useState(supabase?'':'Product catalog is not configured.')
  const [catalogReload,setCatalogReload]=useState(0)
  // Set once a catalogue has been shown, so a later refresh can fail quietly
  // instead of replacing a working grid with an error panel.
  const catalogReadyRef=useRef(Boolean(cachedCatalog))
  const retryCatalog=()=>{if(!supabase)return;setCatalogLoading(true);setCatalogError('');setCatalogReload(value=>value+1)}
  // Signing in returns the customer to wherever they were, so the dialog never
  // hijacks browsing. A bare landing page still lands them on the dashboard.
  const navigateAfterAuth=()=>{const returnToCheckout=localStorage.getItem(CHECKOUT_RETURN_KEY)==='#/checkout';if(returnToCheckout)localStorage.removeItem(CHECKOUT_RETURN_KEY);const returnTo=authReturnRef.current;authReturnRef.current='#/';navigate(returnToCheckout?'#/checkout':returnTo==='#/'?'#/dashboard/overview':returnTo)}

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
        navigateAfterAuth()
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
        navigateAfterAuth()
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
  useEffect(()=>{
    const client=supabase
    if(!client)return
    let active=true
    let requestSequence=0
    const loadCatalog=async({silent=false}:{silent?:boolean}={})=>{
      const request=++requestSequence
      if(!silent)setCatalogLoading(true)
      try{
        const catalogResult=await client.from('catalog_products').select('id,name,category,product_type,description,texture,product_length,price,old_price,image,image_path,tag,stock_quantity,active').order('created_at',{ascending:true})
        let products:CatalogProduct[]
        if(catalogResult.error?.code==='42703'&&catalogResult.error.message.includes('description')){
          console.warn('Product descriptions are unavailable until the catalog description migration is applied.')
          const legacyResult=await client.from('catalog_products').select('id,name,category,product_type,texture,product_length,price,old_price,image,image_path,tag,stock_quantity,active').order('created_at',{ascending:true})
          if(legacyResult.error)throw legacyResult.error
          products=(legacyResult.data||[]).map(mapCatalogProduct)
        }else{
          if(catalogResult.error)throw catalogResult.error
          products=(catalogResult.data||[]).map(mapCatalogProduct)
        }
        if(!active||request!==requestSequence)return
        setCatalogProducts(products)
        catalogReadyRef.current=true
        writeCatalogCache(products)
        setCatalogError('')
      }catch(loadError){
        if(!active||request!==requestSequence)return
        console.error('Unable to load product catalogue:',loadError)
        if(!catalogReadyRef.current)setCatalogError('Products could not be loaded. Check your connection and try again.')
      }finally{
        if(active&&request===requestSequence)setCatalogLoading(false)
      }
    }
    loadCatalog({silent:Boolean(cachedCatalog)})
    const channel=client.channel('store-catalog').on('postgres_changes',{event:'*',schema:'public',table:'catalog_products'},()=>loadCatalog({silent:true})).subscribe()
    return()=>{active=false;client.removeChannel(channel)}
  },[catalogReload])
  useEffect(()=>{if(!signedIn||!supabase)return;const client=supabase;const load=async()=>{const {data:{user}}=await client.auth.getUser();if(!user)return;const [cartRows,wishlistRows,addressRows,orderRows]=await Promise.all([client.from('customer_cart').select('*').eq('user_id',user.id),client.from('customer_wishlist').select('*').eq('user_id',user.id),client.from('customer_addresses').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),client.from('customer_orders').select('*,customer_order_items(*)').eq('user_id',user.id).order('created_at',{ascending:false})]);if(cartRows.data)setCart(cartRows.data.map(row=>({name:row.product_name,type:row.product_type,price:Number(row.price),image:row.image,quantity:row.quantity,customOptions:row.custom_options||undefined})));if(wishlistRows.data)setWishlist(wishlistRows.data.map(row=>row.product_name));if(addressRows.data)setAddresses(addressRows.data.map(row=>({id:row.id,label:row.label,address:row.address,phone:row.phone||''})));if(orderRows.data){setOrders(orderRows.data.map(row=>({id:row.public_id,name:row.customer_name,email:row.customer_email,address:row.shipping_address,phone:row.phone,payment:row.payment_method,paymentStatus:row.payment_status,total:Number(row.total),status:row.status,createdAt:row.created_at,items:(row.customer_order_items||[]).map((item:any)=>({name:item.product_name,type:item.product_type,price:Number(item.price),quantity:item.quantity,image:item.image,customOptions:item.custom_options||undefined}))})));if(orderRows.data.length){setNotifications(previous=>{if(previous.some(item=>item.type==='order'&&previous.length))return previous;const loaded=orderRows.data.slice(0,5).map((row:any)=>({id:`order-${row.public_id}`,type:'order',title:'Order update',message:`${row.public_id} is ${row.status.toLowerCase()}`,time:new Date(row.created_at).toLocaleDateString(),read:true,route:'#/dashboard/orders'}));const next=[...loaded,...previous].slice(0,20);localStorage.setItem('pieceview_notifications',JSON.stringify(next));return next})}}setBackendReady(true)};load()},[signedIn])
  useEffect(()=>{
    if(!signedIn||!backendReady||!supabase)return;
    const client=supabase;
    const timer=window.setTimeout(async()=>{
      const {data:{user}}=await client.auth.getUser();
      if(!user)return;
      await client.from('customer_cart').delete().eq('user_id',user.id);
      if(cart.length)await client.from('customer_cart').insert(cart.map(item=>({user_id:user.id,product_name:item.name,product_type:item.type||null,price:item.price,image:item.image||null,quantity:item.quantity||1,custom_options:item.customOptions||null,updated_at:new Date().toISOString()})))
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
    if(window.location.hash.startsWith('#/auth/'))navigateAfterAuth()
  }

  const openAuth=(mode:'login'|'signup')=>{const current=window.location.hash;if(current&&!current.startsWith('#/auth/'))authReturnRef.current=current;setAuthMode(mode);setError('');setAuthOpen(true);window.location.hash=`#/auth/${mode}`}
  const closeAuth=()=>{const returnToCheckout=localStorage.getItem(CHECKOUT_RETURN_KEY)==='#/checkout';if(returnToCheckout)localStorage.removeItem(CHECKOUT_RETURN_KEY);setAuthOpen(false);if(window.location.hash.startsWith('#/auth/'))window.location.hash=returnToCheckout?'#/checkout':authReturnRef.current}

  if(passwordResetRoute)return <AuthDialog close={()=>{window.location.pathname='/'}} submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} mode='reset' setMode={setAuthMode} loading={authLoading}/>

  const admin=window.location.pathname.replace(/\/$/, '')==='/admin'||hash==='#/admin'
  if(admin){if(!signedIn)return <AdminPasswordLogin/>;if(adminRoleLoading)return <AdminAccessLoading/>;if(!isAdmin)return <AdminAccessDenied denied error={adminRoleError}/>;return <AdminPage user={currentUser}/>}

  if(!dashboard) return <>
    <StoreRoutes hash={hash} cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} setNotice={setNotice} notice={notice} setOrders={setOrders} setNotifications={setNotifications} catalogProducts={catalogProducts} catalogLoading={catalogLoading} catalogError={catalogError} catalogConfigured={Boolean(supabase)} retryCatalog={retryCatalog} signedIn={signedIn} currentUser={currentUser} authReady={authReady} openAuth={openAuth}/>
    {authOpen&&<AuthDialog close={closeAuth} submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} mode={authMode} setMode={setAuthMode} loading={authLoading}/>}
    {authStatus&&<VerificationStatus status={authStatus} email={email} close={()=>setAuthStatus(null)}/>}
  </>

  const go=(name:string)=>navigate(`#/dashboard/${name}`)
  const accountSearchResults=searchAccountActivity({
    query,
    orders,
    addresses,
    cart,
    wishlist,
    products:catalogProducts,
    notifications,
    user:currentUser,
  })
  const openAccountSearchResult=(result:ReturnType<typeof searchAccountActivity>[number])=>{
    setQuery('')
    if(result.id.startsWith('notification:')){
      const notificationId=result.id.slice('notification:'.length)
      const next=notifications.map(item=>item.id===notificationId?{...item,read:true}:item)
      setNotifications(next)
      localStorage.setItem('pieceview_notifications',JSON.stringify(next))
    }
    navigate(result.route)
  }

  return <div className="app-shell cx-shell">
    <aside id="customer-navigation" className={`sidebar ${menuOpen?'open':''}`}><button type="button" className="mobile-close" aria-label="Close customer navigation" onClick={()=>setMenuOpen(false)}><X size={20}/></button><button className="brand" onClick={()=>go('overview')}><BrandMark /><strong>PIECE VIEW</strong></button><nav><p>My Piece View</p><button className={route==='overview'?'active':''} onClick={()=>go('overview')}><LayoutDashboard/>Overview</button><button className={route==='orders'?'active':''} onClick={()=>go('orders')}><ShoppingBag/>My orders</button><button className={route==='tracking'?'active':''} onClick={()=>go('tracking')}><Package size={18}/>Track order</button><button className={route==='wishlist'?'active':''} onClick={()=>go('wishlist')}><Heart size={18}/>Wishlist</button><button className={route==='addresses'?'active':''} onClick={()=>go('addresses')}><MapPin size={18}/>Saved addresses</button><p>Account</p><button className={route==='account'?'active':''} onClick={()=>go('account')}><Settings/>My account</button><button className={route==='settings'?'active':''} onClick={()=>go('settings')}><SlidersHorizontal size={18}/>Preferences</button><button className={route==='support'?'active':''} onClick={()=>navigate('#/support')}><CircleHelp/>Support</button><button className={route==='returns'?'active':''} onClick={()=>navigate('#/returns')}><RotateCcw size={18}/>Returns</button>{isAdmin&&<button className={hash==='#/admin'?'active':''} onClick={()=>navigate('#/admin')}><Shield size={18}/>Admin panel</button>}</nav><div className="sidebar-footer"><div className="profile-avatar">{signedIn&&currentUser?(currentUser.name.split(' ').map((n:string)=>n[0]).join('').slice(0,2).toUpperCase()):'?'}</div><div><strong>{signedIn&&currentUser?currentUser.name:'Guest user'}</strong><span>{signedIn&&currentUser?currentUser.email:'Not signed in'}</span></div><button onClick={async()=>{if(signedIn&&supabase){await supabase.auth.signOut();setNotice('Signed out')}else setAuthOpen(true)}}>{signedIn?<LogOut/>:<ChevronRight/>}</button></div></aside>{menuOpen&&<button type="button" className="menu-backdrop" aria-label="Close customer navigation" onClick={()=>setMenuOpen(false)}/>}<main className="dashboard-main"><header className="topbar"><button type="button" className="menu-button" aria-label="Open customer navigation" aria-expanded={menuOpen} aria-controls="customer-navigation" onClick={()=>setMenuOpen(true)}><Menu/></button><label className="search"><Search/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search account activity..."/></label><div className="top-actions"><div className="notification-wrap"><button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={()=>setNotificationsOpen(open=>!open)}><Bell/>{notifications.some(item=>!item.read)&&<span className="notification-dot"/>}</button>{notificationsOpen&&<section className="notification-panel" role="dialog" aria-label="Customer notifications"><header><h2>Notifications</h2><button onClick={()=>{const read=notifications.map(item=>({...item,read:true}));setNotifications(read);localStorage.setItem('pieceview_notifications',JSON.stringify(read));setNotificationsOpen(false)}}>Mark all read</button></header><div>{notifications.length?notifications.map(item=><button className={`notification-row ${item.read?'read':''}`} key={item.id} onClick={()=>{const read=notifications.map(row=>row.id===item.id?{...row,read:true}:row);setNotifications(read);localStorage.setItem('pieceview_notifications',JSON.stringify(read));if(item.route)navigate(item.route);setNotificationsOpen(false)}}><span className="notification-symbol">{item.type==='order'?'₦':item.type==='address'?'⌖':item.type==='verification'?'✓':'•'}</span><div><strong>{item.title}</strong><p>{item.message}</p><time>{item.time}</time></div></button>):<p className="notification-empty">No new activity yet.</p>}</div></section>}</div><button className="landing-return" onClick={()=>navigate('#/')} >Storefront</button><button className="signin-button" onClick={()=>signedIn?setNotice('Account menu opened'):setAuthOpen(true)}>{signedIn?'My account':'Sign in'}</button></div></header>
      <div className="dashboard-content">{query.trim()?<AccountSearchResults query={query} results={accountSearchResults} onOpen={openAccountSearchResult}/>:<><div className="page-heading"><div><p className="eyebrow">PIECE VIEW / {routeTitle[route]?.toUpperCase()}</p><h1>{routeTitle[route]}</h1></div></div>
        {route==='overview'&&<CustomerOverview user={currentUser} cartCount={cart.length} wishlistCount={wishlist.length} orderCount={orders.length} orders={orders} products={catalogProducts} go={go}/>}
        {route==='orders'&&<MyOrders items={orders}/>}
        {route==='tracking'&&<Suspense fallback={<p className="admin-empty" role="status">Loading tracking…</p>}><LazyTrackingPage orders={orders}/></Suspense>}
        {route==='wishlist'&&<WishlistDashboard wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} setNotice={setNotice} products={catalogProducts}/>}
        {route==='addresses'&&<AddressPage addresses={addresses} setAddresses={setAddresses} setNotifications={setNotifications}/>}
        {(route==='account'||route==='settings')&&<AccountPage user={currentUser} setNotice={setNotice} setNotifications={setNotifications}/>}
        {route==='help'&&<HelpPage setNotice={setNotice}/>} 
        {route==='returns'&&<PolicyPage kind='returns'/>}
        {route==='shipping'&&<PolicyPage kind='shipping'/>}
      </>}</div></main>{authOpen&&<AuthDialog close={()=>setAuthOpen(false)} submit={submitAuth} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} name={name} setName={setName} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} mode={authMode} setMode={setAuthMode} loading={authLoading}/>}{authStatus&&<VerificationStatus status={authStatus} email={email} close={()=>setAuthStatus(null)} />} {notice&&<div className="toast" role="status">✓ {notice}<button onClick={()=>setNotice('')}><X/></button></div>}</div>
}

function AccountSearchResults({query,results,onOpen}:{query:string,results:ReturnType<typeof searchAccountActivity>,onOpen:(result:ReturnType<typeof searchAccountActivity>[number])=>void}){
  return <section className="account-search-results" aria-labelledby="account-search-title">
    <p className="eyebrow">ACCOUNT SEARCH</p>
    <h2 id="account-search-title">Results for “{query.trim()}”</h2>
    <p className="account-search-count" role="status">{results.length} {results.length===1?'match':'matches'}</p>
    {results.length?<div className="account-search-list">{results.map(result=><button type="button" className="account-search-result" key={result.id} onClick={()=>onOpen(result)}><span>{result.kind}</span><strong>{result.title}</strong><small>{result.detail}</small><ChevronRight size={17}/></button>)}</div>:<p className="account-search-empty">No matching orders, saved pieces, addresses, or account updates.</p>}
  </section>
}


function CustomerOverview({user,cartCount,wishlistCount,orderCount,orders,products,go}:{user:{name:string,email:string}|null,cartCount:number,wishlistCount:number,orderCount:number,orders:any[],products:CatalogProduct[],go:(s:string)=>void}){
  const recent=orders.slice(0,3)
  const categories=Array.from(new Set(products.filter(product=>product.active!==false&&product.category).map(product=>String(product.category)))).slice(0,10)
  return <>
    <section className="customer-summary">
      <article><span><UserRound size={13} aria-hidden/>Welcome back</span><strong>{user?.name||'Guest customer'}</strong><small>{user?.email||'Sign in to manage your account'}</small></article> 
      <article><span><ShoppingBag size={13} aria-hidden/>Cart items</span><strong>{cartCount}</strong><button onClick={()=>navigate('#/cart')}>View cart</button></article>
      <article><span><Heart size={13} aria-hidden/>Wishlist</span><strong>{wishlistCount}</strong><button onClick={()=>go('wishlist')}>View wishlist</button></article>
      <article><span><Package size={13} aria-hidden/>Orders</span><strong>{orderCount}</strong><button onClick={()=>go('orders')}>View orders</button></article>
    </section>
    <section className="cx-overview">
      <article className="cx-panel">
        <header className="cx-panel__head">
          <div><p className="cx-panel__eyebrow">Order activity</p><h2>Recent orders</h2></div>
          {orderCount>0&&<button type="button" onClick={()=>go('orders')}>All orders<ChevronRight size={14}/></button>}
        </header>
        {recent.length?<div className="cx-orders">{recent.map(order=>{
          const status=String(order.status||'Pending')
          return <button type="button" className="cx-order" key={order.id} onClick={()=>go('orders')}>
            <span className="cx-order__id">{order.id}</span>
            <span className="cx-order__meta">{order.items?.length||0} {order.items?.length===1?'piece':'pieces'} · {order.payment||'Payment pending'}</span>
            <strong>₦{Number(order.total||0).toLocaleString('en-NG')}</strong>
            <span className={`cx-status ${status.toLowerCase()}`}>{status}</span>
          </button>
        })}</div>:<p className="cx-panel__empty">No orders yet. Your first piece will appear here the moment it is placed.</p>}
      </article>
      <article className="cx-panel">
        <header className="cx-panel__head"><div><p className="cx-panel__eyebrow">Shortcuts</p><h2>Keep going</h2></div></header>
        <div className="cx-links">
          <button type="button" onClick={()=>go('tracking')}><Package size={15}/><span>Track an order</span><ChevronRight size={16} className="cx-links__go"/></button>
          <button type="button" onClick={()=>go('addresses')}><MapPin size={15}/><span>Manage saved addresses</span><ChevronRight size={16} className="cx-links__go"/></button>
          <button type="button" onClick={()=>navigate('#/shop')}><ShoppingBag size={15}/><span>Continue shopping</span><ChevronRight size={16} className="cx-links__go"/></button>
        </div>
      </article>
      {categories.length>0&&<article className="cx-panel cx-panel--wide">
        <header className="cx-panel__head">
          <div><p className="cx-panel__eyebrow">The collection</p><h2>Shop by category</h2></div>
          <button type="button" onClick={()=>navigate('#/shop')}>All pieces<ChevronRight size={14}/></button>
        </header>
        <div className="cx-cats">{categories.map(name=><button type="button" key={name} onClick={()=>navigate('#/shop?c='+encodeURIComponent(name))}><span className="cx-cats__icon"><CategoryIcon name={name} size={15}/></span><span>{name}</span></button>)}</div>
      </article>}
    </section>
  </>
}

function MyOrders({items}:{items:any[]}){return <><section className="customer-order-summary"><article><span>Active orders</span><strong>{items.filter(item=>item.status==='Pending').length}</strong></article><article><span>Completed</span><strong>{items.filter(item=>item.status==='Completed').length}</strong></article><article><span>Total recorded</span><strong>{items.length}</strong></article></section>{items.length?<section className="admin-table"><h2>My order history</h2>{items.map(order=><div className="admin-table-row" key={order.id}><strong>{order.id}</strong><span>{order.items?.length||0} items · {order.payment}{order.items?.map((item:any,index:number)=><small className="customer-order-item" key={`${item.name}-${index}`}>{item.name}{item.customOptions?` · ${item.customOptions.capSize} cap, ${item.customOptions.density} density, ${item.customOptions.laceType}`:''}</small>)}</span><b>₦{order.total?.toLocaleString('en-NG')}</b></div>)}</section>:<EmptyState title="No orders yet" copy="Your completed purchases and active orders will appear here." action="Shop collection" onAction={()=>navigate('#/shop')}/>}</>}


function WishlistDashboard({wishlist,setWishlist,cart,setCart,setNotice,products}:{wishlist:string[],setWishlist:(items:string[])=>void,cart:any[],setCart:(items:any[])=>void,setNotice:(s:string)=>void,products:CatalogProduct[]}){
  const saved=products.filter(product=>product.active!==false&&wishlist.includes(product.name))
  const add=(product:CatalogProduct)=>{
    const quantity=getCartProductQuantity(cart,product.name)
    const purchaseLimit=Math.min(product.stock_quantity??0,20)
    if(quantity>=purchaseLimit){setNotice(quantity?'You have reached the purchase limit for this piece':'That piece is out of stock');return}
    const newItem:CartItem={...product,quantity:1,cartKey:getCartItemKey({name:product.name})}
    const itemKey=getCartItemKey(newItem)
    const existing=cart.find(item=>getCartItemKey(item)===itemKey)
    const next=existing?cart.map(item=>getCartItemKey(item)===itemKey?{...item,quantity:(item.quantity||1)+1}:item):[...cart,newItem]
    setCart(next)
    localStorage.setItem('pieceview_cart',JSON.stringify(next))
    setNotice(product.name+' added to cart')
  }
  return saved.length?<section className="customer-product-grid">{saved.map(product=><article className="customer-product" key={product.id||product.name}><div><img src={product.image} alt={product.name}/><button className="remove-wishlist" onClick={()=>{const next=wishlist.filter(name=>name!==product.name);setWishlist(next);localStorage.setItem('pieceview_wishlist',JSON.stringify(next))}}>Remove</button></div><h3><button className="product-title-link" onClick={()=>navigate('#/shop/product/'+(product.id??encodeURIComponent(product.name)))}>{product.name}</button></h3><p>{[product.type,product.texture,product.length].filter(Boolean).join(' | ')}</p><CatalogPrice product={product}/><CatalogStock product={product}/><button onClick={()=>add(product)} disabled={(product.stock_quantity??0)<=0}>Add to cart</button></article>)}</section>:<EmptyState title="Your wishlist is empty" copy="Save pieces you love so you can find them easily later." action="Shop collection" onAction={()=>navigate('#/shop')}/>
}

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


function HelpPage({setNotice}:{setNotice:(s:string)=>void}){return <section className="help-grid">{['Managing orders','Shipping & delivery','Customer accounts','Payments & payouts'].map(item=><button key={item} onClick={()=>setNotice(`${item} article opened`)}><span><CircleHelp/></span><div><h2>{item}</h2><p>View setup guides and common answers</p></div><ChevronRight/></button>)}</section>}
function VerificationStatus({status,email,close}:{status:'sent'|'verified',email:string,close:()=>void}){const verified=status==='verified';return <div className="modal-backdrop" role="presentation"><section className="verification-status" role="dialog" aria-modal="true"><div className={`verification-icon ${verified?'verified':''}`}>{verified?<span>✓</span>:<BrandMark/>}</div><p className="landing-eyebrow">{verified?'EMAIL VERIFIED':'CHECK YOUR EMAIL'}</p><h2>{verified?'You’re verified':'Verification email sent'}</h2><p>{verified?'Your Piece View account is ready. Welcome to the collection.':`We sent a verification link to ${email||'your email address'}. Open it to activate your account.`}</p><button className="verification-primary" onClick={close}>{verified?'Continue':'Done'}</button>{!verified&&<button className="verification-secondary" onClick={()=>navigate('#/auth/login')}>Back to sign in</button>}</section></div>}

function AdminPasswordLogin(){const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [loading,setLoading]=useState(false);const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!email.trim()||!password)return setError('Enter the administrator email and password.');if(!supabase)return setError('Authentication is unavailable.');setLoading(true);setError('');const {error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});setLoading(false);if(error)setError(error.message)};return <main className="admin-password-page"><form className="admin-password-card" onSubmit={submit}><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>Administrator</h1><p>Sign in with an account granted the administrator role.</p><label>Email address<input type="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="Administrator email" autoFocus/></label><label>Password<input type="password" value={password} onChange={event=>setPassword(event.target.value)} placeholder="Administrator password"/></label>{error&&<p className="admin-password-error">{error}</p>}<button disabled={loading}>{loading?'Checking…':'Enter admin'} </button><button type="button" className="admin-password-back" onClick={()=>navigate('#/')}>Return to store</button></form></main>}

function AdminAccessLoading(){return <main className="admin-password-page"><section className="admin-password-card" role="status"><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>Checking access</h1><p>Verifying administrator permissions…</p></section></main>}

function AdminAccessDenied({denied=true,error=''}:{denied?:boolean,error?:string}){return <main className="admin-password-page"><section className="admin-password-card"><BrandMark/><span>PIECE VIEW SECURE AREA</span><h1>{denied?'Access denied':'Administrator'}</h1><p>{error?`Unable to verify administrator access: ${error}`:'This area is restricted to the authorized administrator account.'}</p><button onClick={()=>navigate('#/')}>Return to store</button></section></main>}

function AdminPage({user}:{user:{name:string,email:string}|null}){const [tab,setTab]=useState('overview');const [menuOpen,setMenuOpen]=useState(false);useEffect(()=>{if(!menuOpen)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false)};window.addEventListener('keydown',closeOnEscape);return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)}},[menuOpen]);const [profiles,setProfiles]=useState<any[]>([]);const [notes,setNotes]=useState<any[]>([]);const [orders,setOrders]=useState<any[]>([]);const [inventory,setInventory]=useState<any[]>([]);const [activity,setActivity]=useState<any[]>([]);const [customerActivity,setCustomerActivity]=useState<any[]>([]);const [selectedCustomer,setSelectedCustomer]=useState<any|null>(null);const [title,setTitle]=useState('');const [body,setBody]=useState('');const [message,setMessage]=useState('');const [customerDataError,setCustomerDataError]=useState('');const [adminPeriod,setAdminPeriod]=useState('Year');const registeredCustomers=profiles.filter(profile=>profile.role==='customer');useEffect(()=>{if(!supabase)return;const client=supabase;Promise.all([client.rpc('admin_list_customers'),client.from('admin_notes').select('*').order('created_at',{ascending:false}),client.from('admin_orders').select('*').order('created_at',{ascending:false}),client.from('catalog_products').select('*').order('created_at',{ascending:false}),client.from('admin_activity').select('*').order('created_at',{ascending:false}).limit(20),client.rpc('admin_list_customer_activity')]).then(([users,privateNotes,orderRows,stockRows,activityRows,customerActivityRows])=>{if(users.error)setCustomerDataError(users.error.message);else setProfiles(users.data||[]);if(customerActivityRows.error)setCustomerDataError(customerActivityRows.error.message);setNotes(privateNotes.data||[]);if(orderRows.error)setCustomerDataError(orderRows.error.message);else setOrders(orderRows.data||[]);if(stockRows.error)setMessage(stockRows.error.message);else setInventory((stockRows.data||[]).map(mapCatalogProduct));setActivity(activityRows.data||[]);setCustomerActivity(customerActivityRows.data||[])})},[]);useEffect(()=>{if(!supabase)return;const client=supabase;let active=true;const reload=async()=>{const [users,customerRows]=await Promise.all([client.rpc('admin_list_customers'),client.rpc('admin_list_customer_activity')]);if(!active)return;setCustomerDataError(users.error?.message||customerRows.error?.message||'');if(!users.error)setProfiles(users.data||[]);if(!customerRows.error)setCustomerActivity(customerRows.data||[])};reload();const interval=window.setInterval(reload,15000);const channel=client.channel('admin-live-customers').on('postgres_changes',{event:'*',schema:'public',table:'profiles'},reload).on('postgres_changes',{event:'INSERT',schema:'public',table:'admin_customer_activity'},reload).subscribe();return()=>{active=false;window.clearInterval(interval);client.removeChannel(channel)}},[]);const addNote=async(event:React.FormEvent)=>{event.preventDefault();if(!title.trim()||!body.trim())return setMessage('Add a title and message.');if(!supabase)return;const {data:{user:authUser}}=await supabase.auth.getUser();if(!authUser)return;const {error}=await supabase.from('admin_notes').insert({owner_id:authUser.id,title:title.trim(),body:body.trim()});if(error)setMessage(error.message);else{setTitle('');setBody('');setMessage('Private note saved');const {data}=await supabase.from('admin_notes').select('*').order('created_at',{ascending:false});setNotes(data||[])}};const tabs: Array<[string,string,typeof LayoutDashboard]>=[['overview','Overview',LayoutDashboard],['users','Users',Users],['analytics','Analytics',BarChart3],['customers','Customers',UserRound],['orders','Orders',ShoppingBag],['inventory','Products',Package],['marketing','Marketing',Megaphone],['notes','Private notes',StickyNote],['activity','Activity',Activity],['settings','Settings',Settings]];return <main className="admin-page cx-admin"><aside id="admin-navigation" className={`admin-sidebar ${menuOpen?'open':''}`}><button type="button" className="admin-mobile-close" aria-label="Close admin menu" onClick={()=>setMenuOpen(false)}><X/></button><div className="admin-brand"><BrandMark/><strong>PIECE VIEW</strong></div><span>Administrator</span><nav>{tabs.map(([key,label,Icon])=><button key={key} className={tab===key?'active':''} onClick={()=>{setTab(key);setMenuOpen(false)}}><Icon/>{label}</button>)}</nav><button className="admin-logout" onClick={async()=>{if(supabase)await supabase.auth.signOut();navigate('#/')}}>Sign out</button></aside>{menuOpen&&<button type="button" className="admin-menu-backdrop" aria-label="Close admin menu" onClick={()=>setMenuOpen(false)}/>}<section className="admin-main"><header><button type="button" className="admin-header-menu" aria-label="Open admin menu" aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={()=>setMenuOpen(true)}><Menu/></button><div><p>ADMINISTRATION</p><h1>{tabs.find(item=>item[0]===tab)?.[1]}</h1></div><div className="admin-user"><span>{user?.name||'Administrator'}</span><small>{user?.email}</small></div></header>{customerDataError&&<p className="admin-message" role="alert">{customerDataError}</p>}{tab==='overview'&&<><section className="admin-stats"><article><span>Registered customers</span><strong>{registeredCustomers.length}</strong><small>Customer accounts</small></article><article><span>Orders</span><strong>{orders.length}</strong><small>Recorded transactions</small></article><article><span>Shop products</span><strong>{inventory.filter(item=>item.active!==false).length}</strong><small>Active catalog items</small></article><article><span>Private notes</span><strong>{notes.length}</strong><small>Admin-only records</small></article></section><section className="admin-panels"><article><h2>Recent users</h2>{profiles.slice(0,6).map(profile=><div className="admin-row" key={profile.id}><strong>{profile.full_name||profile.email}</strong><span>{profile.role}</span></div>)}{!profiles.length&&<p className="admin-empty">No registered users yet.</p>}</article><article><h2>Recent customer activity</h2>{customerActivity.slice(0,6).map(item=><div className="admin-row" key={item.id}><strong>{item.action}</strong><span>{item.actor_email||item.details||'Customer'}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{!customerActivity.length&&<p className="admin-empty">No live customer activity yet.</p>}</article></section></>} {tab==='users'&&<section className="admin-customer-layout"><div className="admin-table"><h2>Registered users</h2>{profiles.map(profile=><button className={`admin-customer-row ${selectedCustomer?.id===profile.id?'active':''}`} key={profile.id} onClick={()=>setSelectedCustomer(profile)}><strong>{profile.full_name||profile.email?.split('@')[0]||'No name'}</strong><span>{profile.email}</span><b>{profile.role}</b></button>)}{!profiles.length&&<p className="admin-empty">No registered users yet.</p>}</div>{selectedCustomer?<article className="admin-customer-detail"><h2>Customer details</h2><label>Full name<input value={selectedCustomer.full_name||''} onChange={event=>setSelectedCustomer({...selectedCustomer,full_name:event.target.value})}/></label><label>Email address<input type="email" value={selectedCustomer.email||''} onChange={event=>setSelectedCustomer({...selectedCustomer,email:event.target.value})}/></label><label>Phone number<input value={selectedCustomer.phone||''} onChange={event=>setSelectedCustomer({...selectedCustomer,phone:event.target.value})}/></label><label>Account role<select value={selectedCustomer.role||'customer'} onChange={event=>setSelectedCustomer({...selectedCustomer,role:event.target.value})}><option value="customer">Customer</option><option value="admin">Administrator</option></select></label><button onClick={async()=>{if(!supabase)return;const {error}=await supabase.from('profiles').update({full_name:selectedCustomer.full_name,email:selectedCustomer.email,phone:selectedCustomer.phone||null,role:selectedCustomer.role}).eq('id',selectedCustomer.id);if(error)setMessage(error.message);else{setProfiles(previous=>previous.map(profile=>profile.id===selectedCustomer.id?selectedCustomer:profile));setMessage('Customer details updated')}}}>Save customer</button>{message&&<p className="admin-message">{message}</p>}<h3>Recent customer activity</h3>{customerActivity.filter(item=>item.user_id===selectedCustomer.id).slice(0,12).map(item=><div className="admin-row" key={item.id}><strong>{item.action}</strong><span>{item.details}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{!customerActivity.some(item=>item.user_id===selectedCustomer.id)&&<p className="admin-empty">No activity recorded for this customer.</p>}</article>:<article className="admin-customer-detail"><h2>Customer details</h2><p className="admin-empty">Select a customer to view and edit details.</p></article>}</section>} {tab==='orders'&&<Suspense fallback={<p className="admin-empty" role="status">Loading orders…</p>}><LazyAdminOrders orders={orders} setOrders={setOrders} setInventory={setInventory} setMessage={setMessage}/></Suspense>} {tab==='inventory'&&<Suspense fallback={<p className="admin-empty" role="status">Loading products…</p>}><LazyAdminCatalog products={inventory} onProductsChange={setInventory} message={message} setMessage={setMessage}/></Suspense>} {tab==='marketing'&&<Suspense fallback={<p className="admin-empty" role="status">Loading marketing…</p>}><LazyMarketingAdmin/></Suspense>} {tab==='notes'&&<section className="admin-note-layout"><form onSubmit={addNote}><h2>Add private note</h2><label>Title<input value={title} onChange={event=>setTitle(event.target.value)} placeholder="Internal title"/></label><label>Message<textarea value={body} onChange={event=>setBody(event.target.value)} placeholder="Sensitive information"/></label>{message&&<p className="admin-message">{message}</p>}<button type="submit">Save securely</button></form><div className="admin-notes"><h2>Private notes</h2>{notes.map(note=><article key={note.id}><strong>{note.title}</strong><p>{note.body}</p><time>{note.created_at?new Date(note.created_at).toLocaleString():''}</time></article>)}{!notes.length&&<p className="admin-empty">No private notes yet.</p>}</div></section>} {tab==='activity'&&<section className="admin-table"><h2>Recent activity</h2><div className="admin-activity-list">{customerActivity.map(item=><div className="admin-table-row" key={item.id}><strong>{item.action}</strong><span>{item.actor_email||'Customer'}</span><time>{item.details||''} · {item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}{activity.map(item=><div className="admin-table-row" key={`admin-${item.id}`}><strong>{item.action}</strong><span>{item.actor_email||'System'}</span><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div>)}</div>{!customerActivity.length&&!activity.length&&<p className="admin-empty">No recent activity recorded.</p>}</section>} {tab==='analytics'&&<Suspense fallback={<p className="admin-empty" role="status">Loading analytics…</p>}><LazyAnalytics orders={orders} period={adminPeriod} setPeriod={setAdminPeriod}/></Suspense>} {tab==='customers'&&<section className="admin-table"><h2>Registered customers ({registeredCustomers.length})</h2>{registeredCustomers.map(profile=><div className="admin-table-row" key={profile.id}><strong>{profile.full_name||profile.email?.split('@')[0]||'Customer'}</strong><span>{profile.email}</span><time>{profile.role||'customer'} · {profile.created_at?new Date(profile.created_at).toLocaleDateString():''}</time></div>)}{!registeredCustomers.length&&<p className="admin-empty">No registered customers.</p>}</section>} {tab==='settings'&&<section className="admin-settings"><h2>Security settings</h2><dl><div><dt>Administrator account</dt><dd>{user?.email||'Role-based access'}</dd></div><div><dt>Admin route</dt><dd>/admin</dd></div><div><dt>Authentication</dt><dd>Supabase password login</dd></div><div><dt>Data protection</dt><dd>Row Level Security required</dd></div></dl></section>}</section></main>}

function CatalogPrice({product}:{product:CatalogProduct}){const hasDiscount=product.oldPrice>product.price;return <span className="catalog-price"><strong>₦{product.price.toLocaleString('en-NG')}</strong>{hasDiscount&&<><del>₦{product.oldPrice.toLocaleString('en-NG')}</del><small>Sale</small></>}</span>}

function CatalogStock({product}:{product:CatalogProduct}){const inStock=(product.stock_quantity??0)>0;return <span className={`catalog-stock${inStock?'':' sold-out'}`}>{inStock?'In stock':'Sold out'}</span>}

export default App
