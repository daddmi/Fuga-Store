import {StrictMode,useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,NavLink,useLocation,useNavigate} from 'react-router-dom'
import {Component,ReactNode} from 'react'
import './styles.css'
class Boundary extends Component<{children:ReactNode},{bad:boolean}>{state={bad:false};static getDerivedStateFromError(){return {bad:true}}
render(){return this.state.bad?<section className="wrap"><h1>Something went wrong</h1><p>Refresh the page to try again.</p><a className="btn" href="/">Go to homepage</a></section>:this.props.children}}
import {List,Detail,Auth,kinds,Featured,Search,SearchBox,Seller,db} from './pages'
import {Dash} from './dash'
import {Doc,DOCS,PolicyIndex,Help,Contact,Cart,Done} from './info'

const nav=[['/marketplace','Marketplace'],['/services','Services'],['/accommodation','Accommodation'],['/about','About'],['/cart','Cart'],['/account','Account']]
const paths=[['/marketplace','Products','Browse items from campus sellers.'],
['/services','Services','Find a provider and request what you need.'],
['/accommodation','Accommodation','Explore places and request an inspection.']]
const steps=[['Products','Check the price and stock, then arrange payment and collection directly with the vendor.'],
['Services','Describe what you need and agree on the quote and timing before work begins.'],
['Accommodation','Review rent and inspection fees, then request a viewing before making a decision.']]
type AuthState={status:'loading'|'signed-out'|'signed-in'|'error',userId:string|null,roles:string[],allRoles:{role:string,status:string}[],accountStatus:string|null,message?:string}
type MenuCategory={id:string,name:string,slug:string,type:string}
type MenuCategoryState={status:'idle'|'loading'|'ready'|'error',rows:MenuCategory[]}
const dashboardFor=(roles:string[])=>roles.includes('admin')?'/admin':roles.includes('vendor')?'/vendor':roles.includes('agent')?'/agent':'/account'
const roleLinks:Record<string,[string,string][]>={
customer:[['/account/orders','My orders'],['/account/favourites','My favourites'],['/account/requests','Service requests'],['/account/inspections','Property requests'],['/account/settings','Settings']],
vendor:[['/vendor','Vendor dashboard'],['/vendor/products','My products'],['/vendor/orders','Orders'],['/vendor/requests','Customer requests'],['/vendor/settings','Account settings']],
agent:[['/agent','Agent dashboard'],['/agent/properties','My properties'],['/agent/inspections','Property requests'],['/agent/payments','Inspection payments'],['/agent/settings','Account settings']],
admin:[['/admin','Admin dashboard'],['/admin/users','Users'],['/admin/vendors','Vendors'],['/admin/agents','Agents'],['/admin/products','Products'],['/admin/services','Services'],['/admin/properties','Properties'],['/admin/orders','Orders'],['/admin/categories','Categories'],['/admin/featured','Featured products'],['/admin/complaints','Complaints'],['/admin/announcements','Announcements'],['/admin/audit','Audit log']]}

function Home(){return <>
<section className="hero">
  <div className="wrap hero-inner">
    <div className="hero-copy">
      <span className="eyebrow">For Federal University Gashua</span>
      <h1>Find what you need around FUGA.</h1>
      <p>Shop from campus sellers, request a service or find accommodation in Gashua.</p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/marketplace">Browse marketplace</Link>
      </div>
    </div>
    <div className="hero-panel">
      <div className="search-panel">
        <span className="panel-label">Search FUGA STORE</span>
        <SearchBox/>
      </div>
      <nav className="quick-links" aria-label="Explore the marketplace">
        {paths.map(([to,t,d])=><Link className="quick-link" key={to} to={to}>
          <span><strong>{t}</strong><small>{d}</small></span>
          <b aria-hidden="true">↗</b>
        </Link>)}
      </nav>
    </div>
  </div>
</section>
<section className="featured-section"><Featured/></section>
<section className="process-band"><div className="wrap process-section">
  <div className="section-heading">
    <div><span className="eyebrow">How it works</span><h2>Choose what you need</h2></div>
  </div>
  <div className="process-grid">{steps.map(([t,d],index)=><article className="process-card" key={t}>
    <span className="process-number">0{index+1}</span><h3>{t}</h3><p>{d}</p>
  </article>)}</div>
</div></section>
<section className="wrap participation-section">
  <div><h2>Sell or list a property</h2><p>Apply to offer products, services or accommodation to the FUGA community.</p></div>
  <div className="participation-actions"><Link className="btn btn-secondary" to="/vendor/apply">Apply as a vendor</Link><Link className="btn btn-secondary" to="/agent/apply">Apply as an agent</Link></div>
</section>
</>}

function About(){return <section className="wrap"><h1>About FUGA STORE</h1>
<p className="lede">FUGA STORE is a modern campus marketplace for buying products, requesting services and finding properties around Federal University Gashua.</p>
<div className="about-grid"><article><span className="eyebrow">Customers</span><h2>Browse with confidence</h2><p>Find campus listings, save favourites, place orders and track requests from one account.</p></article><article><span className="eyebrow">Vendors & agents</span><h2>Grow your business</h2><p>Manage listings, orders, payment confirmations and customer activity from purpose-built dashboards.</p></article></div></section>}

function Message({title,text}:{title:string,text:string}){return <section className="wrap"><h1>{title}</h1><p>{text}</p><Link className="btn" to="/">Go to homepage</Link></section>}

function PublicHeader({auth,unread}:{auth:AuthState,unread:number}){
const [mobileOpen,setMobileOpen]=useState(false),[openMenu,setOpenMenu]=useState(''),[menuCategories,setMenuCategories]=useState<MenuCategoryState>({status:'idle',rows:[]}),[signOutError,setSignOutError]=useState('')
const {pathname}=useLocation(),headerRef=useRef<HTMLElement>(null),menuButtonRef=useRef<HTMLButtonElement>(null),closeButtonRef=useRef<HTMLButtonElement>(null),menuButtons=useRef<Record<string,HTMLButtonElement|null>>({}),categoryRequest=useRef(false),go=useNavigate()
async function loadCategories(){if(categoryRequest.current)return;categoryRequest.current=true;setMenuCategories({status:'loading',rows:[]})
try{const {data,error}=await db.from('categories').select('id,name,slug,type').eq('active',true).order('name');if(error)throw error;setMenuCategories({status:'ready',rows:(data??[]) as MenuCategory[]})}
catch{setMenuCategories({status:'error',rows:[]})}finally{categoryRequest.current=false}}
function toggleMenu(id:string){const next=openMenu===id?'':id;setOpenMenu(next);if(next&&next!=='account'&&menuCategories.status==='idle')void loadCategories()}
function closeNavigation(){setOpenMenu('');setMobileOpen(false);menuButtonRef.current?.focus()}
async function signOut(){setSignOutError('');const {error}=await db.auth.signOut();if(error){setSignOutError('You could not be signed out. Try again.');return}setOpenMenu('');setMobileOpen(false);go('/')}
useEffect(()=>{if(!mobileOpen)return
const previous=document.body.style.overflow;document.body.style.overflow='hidden';closeButtonRef.current?.focus()
return()=>{document.body.style.overflow=previous}},[mobileOpen])
useEffect(()=>{const onPointer=(e:PointerEvent)=>{if(e.target instanceof Node&&!headerRef.current?.contains(e.target))setOpenMenu('')}
const onKey=(e:KeyboardEvent)=>{if(e.key!=='Escape')return
if(openMenu){menuButtons.current[openMenu]?.focus();setOpenMenu('')}
if(mobileOpen){setMobileOpen(false);menuButtonRef.current?.focus()}}
document.addEventListener('pointerdown',onPointer);document.addEventListener('keydown',onKey)
return()=>{document.removeEventListener('pointerdown',onPointer);document.removeEventListener('keydown',onKey)}},[openMenu,mobileOpen])
const navigate=()=>{setOpenMenu('');setMobileOpen(false)}
const categoryPanel=(type:string,base:string,label:string)=>{const items=menuCategories.rows.filter(x=>x.type===type)
return <div className="nav-dropdown" id={`menu-${type}`}>
<Link className="dropdown-primary" to={base} onClick={navigate}>Browse {label}<span aria-hidden="true">→</span></Link>
<span className="dropdown-label">Available categories</span>
{menuCategories.status==='loading'&&<p role="status">Loading categories…</p>}
{menuCategories.status==='error'&&<div role="alert"><p>Categories could not be loaded.</p><button type="button" onClick={()=>void loadCategories()}>Try again</button></div>}
{menuCategories.status==='ready'&&items.length===0&&<p>No categories are available right now.</p>}
{menuCategories.status==='ready'&&items.length>0&&<div className="dropdown-category-list">{items.map(x=><Link key={x.id} to={`${base}/category/${x.slug}`} onClick={navigate}>{x.name}</Link>)}</div>}
{auth.status==='signed-in'&&type==='service'&&auth.roles.includes('customer')&&<Link className="dropdown-secondary" to="/account/requests" onClick={navigate}>My service requests</Link>}
{auth.status==='signed-in'&&type==='property'&&auth.roles.includes('customer')&&<Link className="dropdown-secondary" to="/account/inspections" onClick={navigate}>My property requests</Link>}
</div>}
const group=(id:string,label:string,type:string,base:string,allLabel:string)=>{const active=pathname===base||pathname.startsWith(base+'/')||(id==='marketplace'&&pathname.startsWith('/product/'))
return <li className={`nav-group${openMenu===id?' is-open':''}${active?' route-active':''}`} key={id}>
<button ref={el=>{menuButtons.current[id]=el}} className={active?'active':''} type="button" aria-expanded={openMenu===id} aria-controls={`menu-${type}`} onClick={()=>toggleMenu(id)}>{label}<span aria-hidden="true">⌄</span></button>
{openMenu===id&&categoryPanel(type,base,allLabel)}</li>
}
const accountContent=[...new Map(auth.roles.flatMap(role=>roleLinks[role]??[]).map(([to,label])=>[to,[to,label]])).values()]
return <>
<div className="topline"><div className="wrap"><span>Federal University Gashua</span><Link to="/help">Need help?</Link></div></div>
<header className="public-header" ref={headerRef}><div className="wrap bar">
<Link className="brand" to="/"><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="58" height="58"/><span><strong>FUGA STORE</strong><small>Shop · Sell · Service · Rent</small></span></Link>
<form className="header-search" action="/search"><input type="search" name="q" aria-label="Search FUGA STORE" placeholder="Search products, services…"/><button className="search-submit" aria-label="Search" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4 4"/></svg></button></form>
<div className="header-actions">
<Link className="header-icon-link" to="/cart" aria-label="Cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.5L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg><span className="header-icon-label">Cart</span></Link>
{auth.status==='signed-in'&&unread>0&&<Link className="header-icon-link notification-link" to="/account/notifications" aria-label={`${unread} unread notifications`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><b>{unread}</b></Link>}
{auth.status==='loading'?<span className="auth-restoring" role="status">Restoring session…</span>:auth.status==='signed-in'?<button className="account-trigger" type="button" aria-expanded={openMenu==='account'} aria-controls="account-menu" ref={el=>{menuButtons.current.account=el}} onClick={()=>toggleMenu('account')}>Account <span aria-hidden="true">⌄</span></button>:<Link className="nav-login" to={auth.status==='error'?'/account':'/login'}>{auth.status==='error'?'Account':'Sign in'}</Link>}
{auth.status==='signed-in'?<Link className="account-shortcut" to={dashboardFor(auth.roles)} aria-label="Open your dashboard"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></Link>:auth.status==='loading'?<button className="account-shortcut" type="button" disabled aria-label="Restoring account session"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></button>:<Link className="account-shortcut" to={auth.status==='error'?'/account':'/login'} aria-label="Sign in to your account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></Link>}
<button ref={menuButtonRef} className="menu" type="button" aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls="site-nav" onClick={()=>setMobileOpen(true)}><span aria-hidden="true">☰</span></button>
</div>
<nav id="site-nav" className={`site-nav${mobileOpen?' open':''}`} aria-label="Main navigation">
<div className="mobile-nav-head"><strong>Explore FUGA STORE</strong><button ref={closeButtonRef} type="button" aria-label="Close navigation" onClick={closeNavigation}>×</button></div>
<form className="mobile-search" action="/search"><input type="search" name="q" aria-label="Search FUGA STORE" placeholder="Search products, services…"/><button className="btn btn-primary" type="submit">Search</button></form>
<ul className="nav-list">
{group('marketplace','Marketplace','product','/marketplace','products')}
{group('services','Services','service','/services','services')}
{group('accommodation','Accommodation','property','/accommodation','accommodation')}
<li><NavLink to="/about" onClick={navigate}>About</NavLink></li><li><NavLink to="/help" onClick={navigate}>Help</NavLink></li>
</ul>
<div className="drawer-account">
{auth.status==='loading'?<p role="status">Restoring your account…</p>:auth.status==='signed-in'?<>
<Link className="drawer-account-home" to="/account" onClick={navigate}>My account</Link>
{accountContent.map(([to,label])=><Link key={to} to={to} onClick={navigate}>{label}</Link>)}
<Link to="/account/notifications" onClick={navigate}>Notifications{unread>0?` (${unread})`:''}</Link>
{signOutError&&<p role="alert">{signOutError}</p>}<button type="button" onClick={()=>void signOut()}>Sign out</button>
</>:<><Link to="/login" onClick={navigate}>Sign in</Link><Link to="/register" onClick={navigate}>Create account</Link></>}
</div>
</nav>
{openMenu==='account'&&auth.status==='signed-in'&&<div className="account-dropdown" id="account-menu">
<Link className="dropdown-primary" to={dashboardFor(auth.roles)} onClick={navigate}>Open your dashboard<span aria-hidden="true">→</span></Link>
<Link to="/account" onClick={navigate}>My account</Link>{accountContent.map(([to,label])=><Link key={to} to={to} onClick={navigate}>{label}</Link>)}
<Link to="/account/notifications" onClick={navigate}>Notifications{unread>0?` (${unread})`:''}</Link>
{signOutError&&<p role="alert">{signOutError}</p>}<button type="button" onClick={()=>void signOut()}>Sign out</button>
</div>}
</div></header>
{mobileOpen&&<button className="nav-backdrop" type="button" aria-label="Close navigation" onClick={closeNavigation}/>}
</>}

function WorkspaceHeader({home}:{home:string}){return <header className="workspace-header"><div className="wrap bar">
<Link className="brand" to={home}><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="48" height="48"/><span><strong>FUGA STORE</strong></span></Link>
<nav aria-label="Workspace navigation"><Link to={home}>My workspace</Link></nav>
</div></header>}

function PublicFooter(){return <footer><div className="wrap footer-grid">
<div className="footer-brand"><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="54" height="54"/><div><strong>FUGA STORE</strong><p>Shop, sell, service and rent around Federal University Gashua.</p></div></div>
<div><strong>Explore</strong>{nav.slice(0,3).map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</div>
<div><strong>Support</strong>{[['/help','Help'],['/contact','Contact'],['/vendor/apply','Sell on FUGA'],['/agent/apply','List property']].map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</div>
<div><strong>Legal</strong><Link to="/policies">Policies and guides</Link><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link><Link to="/vendors">Vendor Guide and Agreement</Link></div>
</div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} FUGA STORE</span><span>Federal University Gashua community</span></div></footer>}

function App(){
const {pathname}=useLocation();const [unread,setUnread]=useState(0),[auth,setAuth]=useState<AuthState>({status:'loading',userId:null,roles:[],allRoles:[],accountStatus:null})
const authRoutes=['/login','/register','/forgot-password','/reset-password','/verify-email']
const isAuthRoute=authRoutes.includes(pathname)
const isWorkspaceRoute=/^\/(account|vendor|agent|admin)(?:\/|$)/.test(pathname)
const usesWorkspaceShell=isWorkspaceRoute&&auth.status==='signed-in'
const workspaceHome=pathname.match(/^\/(account|vendor|agent|admin)(?:\/|$)/)?.[0].replace(/\/$/,'')??'/account'
useEffect(()=>{let active=true,revision=0
const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{
const request=++revision
if(!session){setAuth({status:'signed-out',userId:null,roles:[],allRoles:[],accountStatus:null});return}
setAuth({status:'loading',userId:session.user.id,roles:[],allRoles:[],accountStatus:null})
window.setTimeout(()=>{void (async()=>{try{
const [roleResult,profileResult]=await Promise.all([
db.from('user_roles').select('role,status').eq('user_id',session.user.id),
db.from('profiles').select('account_status').eq('id',session.user.id).maybeSingle()])
if(roleResult.error)throw roleResult.error
if(profileResult.error)throw profileResult.error
if(!active||request!==revision)return
const allRoles=(roleResult.data??[]) as {role:string,status:string}[]
setAuth({status:'signed-in',userId:session.user.id,roles:allRoles.filter(x=>x.status==='approved').map(x=>x.role),allRoles,accountStatus:profileResult.data?.account_status??null})
}catch(error){if(!active||request!==revision)return
setAuth({status:'error',userId:session.user.id,roles:[],allRoles:[],accountStatus:null,message:error instanceof Error?error.message:'Your account permissions could not be verified.'})}})()},0)
})
return()=>{active=false;revision++;subscription.unsubscribe()}},[])
useEffect(()=>{if(auth.status!=='signed-in'||!auth.userId){setUnread(0);return}
let active=true
void db.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',auth.userId).is('read_at',null).then(({count,error})=>{if(active)setUnread(error?0:count??0)})
return()=>{active=false}},[auth.status,auth.userId,pathname])
useEffect(()=>{window.scrollTo(0,0)
const t=setTimeout(()=>{const h=pathname==='/'?'':document.querySelector('h1')?.textContent;document.title=h?h+' | FUGA STORE':'FUGA STORE: products, services and properties'},600);return()=>clearTimeout(t)},[pathname])
useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return
  const main=document.querySelector('#main')
  if(!main)return
  const selector='main > section:not(.hero), main > .dashboard-background, .listing-grid > li, .dashboard-content'
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-revealed');reveal.unobserve(entry.target)}
  }),{threshold:.08,rootMargin:'0px 0px -24px 0px'})
  const watch=(element:Element)=>{element.classList.add('reveal-item');reveal.observe(element)}
  const observe=(root:ParentNode)=>{
    if(root instanceof Element&&root.matches(selector))watch(root)
    root.querySelectorAll(selector).forEach(watch)
  }
  const changes=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node instanceof Element)observe(node)
  })))
  observe(main)
  changes.observe(main,{childList:true,subtree:true})
  return()=>{changes.disconnect();reveal.disconnect()}
},[pathname])
return <><a className="skip" href="#main">Skip to content</a>
{isAuthRoute?null:isWorkspaceRoute?(usesWorkspaceShell?<WorkspaceHeader home={workspaceHome}/>:null):<PublicHeader auth={auth} unread={unread}/>}
<main id="main" className={usesWorkspaceShell?'workspace-main':isAuthRoute?'auth-main':''}><Boundary key={pathname}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/>
{(['product','service','property'] as const).flatMap(k=>[...[kinds[k].list,kinds[k].list+'/category/:slug'].map(p=><Route key={p} path={p} element={<List key={k} kind={k}/>}/>),<Route key={k} path={kinds[k].base+'/:id'} element={<Detail key={k} kind={k}/>}/>])}
{([['/login','login'],['/register','register'],['/forgot-password','forgot'],['/reset-password','reset'],['/verify-email','verify']] as const).map(([p,m])=><Route key={p} path={p} element={<Auth key={m} mode={m}/>}/>)}
{['account','vendor','agent','admin'].map(a=><Route key={a} path={a+'/*'} element={<Dash auth={auth}/>}/>)}
<Route path="/policies" element={<PolicyIndex/>}/>{Object.keys(DOCS).map(k=><Route key={k} path={'/'+k} element={<Doc id={k}/>}/>)}<Route path="/search" element={<Search/>}/><Route path="/checkout/done/:id" element={<Done/>}/><Route path="/seller/:id" element={<Seller/>}/><Route path="/help" element={<Help/>}/><Route path="/contact" element={<Contact/>}/><Route path="/cart" element={<Cart/>}/>
<Route path="*" element={<Message title="Page not found" text="Check the address or start again from the homepage."/>}/></Routes></Boundary></main>
{usesWorkspaceShell||isAuthRoute||isWorkspaceRoute?null:<PublicFooter/>}</>}

createRoot(document.getElementById('root')!).render(<StrictMode>{import.meta.env.VITE_MAINTENANCE==='true'?<section className="wrap"><h1>FUGA STORE is being updated</h1><p>Please check back shortly.</p></section>:<BrowserRouter><App/></BrowserRouter>}</StrictMode>)
