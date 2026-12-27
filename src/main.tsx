import {StrictMode,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,NavLink,useLocation} from 'react-router-dom'
import {Component,ReactNode} from 'react'
import './styles.css'
class Boundary extends Component<{children:ReactNode},{bad:boolean}>{state={bad:false};static getDerivedStateFromError(){return {bad:true}}
render(){return this.state.bad?<section className="wrap"><h1>Something went wrong</h1><p>Refresh the page to try again.</p><a className="btn" href="/">Go to homepage</a></section>:this.props.children}}
import {List,Detail,Auth,kinds,Featured,HeroPhoto,Search,SearchBox,Seller,db} from './pages'
import {Dash} from './dash'
import {Doc,DOCS,PolicyIndex,Help,Contact,Cart,Done} from './info'

const nav=[['/marketplace','Marketplace'],['/services','Services'],['/accommodation','Accommodation'],['/about','About'],['/cart','Cart'],['/account','Account']]
const paths=[['/marketplace','Products','Browse items from campus sellers.'],
['/services','Services','Find a provider and request what you need.'],
['/accommodation','Accommodation','Explore places and request an inspection.']]
const steps=[['Products','Check the price and stock, then arrange payment and collection directly with the vendor.'],
['Services','Describe what you need and agree on the quote and timing before work begins.'],
['Accommodation','Review rent and inspection fees, then request a viewing before making a decision.']]

function Home(){return <>
<section className="hero">
  <div className="wrap hero-inner">
    <div className="hero-copy">
      <span className="eyebrow">For Federal University Gashua</span>
      <h1>Find what you need around FUGA.</h1>
      <p>Shop from campus sellers, request a service or find accommodation in Gashua.</p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/marketplace">View products</Link>
      </div>
    </div>
    <div className="hero-panel">
      <HeroPhoto/>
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

function PublicHeader({open,onToggle,unread}:{open:boolean,onToggle:()=>void,unread:number}){return <>
<div className="topline"><div className="wrap"><span>Federal University Gashua</span><Link to="/help">Need help?</Link></div></div>
<header><div className="wrap bar"><Link className="brand" to="/"><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="58" height="58"/><span><strong>FUGA STORE</strong><small>Shop · Sell · Service · Rent</small></span></Link>
<button className="menu" aria-expanded={open} aria-controls="nav" onClick={onToggle}>{open?'Close':'Menu'}</button>
<nav id="nav" className={open?'open':''}>{nav.filter(([to])=>to!=='/cart'&&to!=='/account').map(([to,l])=><NavLink key={to} to={to}>{l}</NavLink>)}
<Link className="nav-icon" to="/cart" aria-label="Cart"><span aria-hidden="true">▢</span><span className="nav-text">Cart</span></Link>
<Link className="nav-account" to="/account">Account{unread>0&&<b>{unread}</b>}</Link></nav></div></header>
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
const [open,setOpen]=useState(false);const {pathname}=useLocation();const [unread,setUnread]=useState(0),[signedIn,setSignedIn]=useState<boolean|null>(null)
const authRoutes=['/login','/register','/forgot-password','/reset-password','/verify-email']
const isAuthRoute=authRoutes.includes(pathname)
const isWorkspaceRoute=/^\/(account|vendor|agent|admin)(?:\/|$)/.test(pathname)
const isMarketplaceRoute=/^\/marketplace(?:\/|$)/.test(pathname)
const usesWorkspaceShell=isWorkspaceRoute||(isMarketplaceRoute&&signedIn===true)
const isResolvingMarketplaceSession=isMarketplaceRoute&&signedIn===null
const workspaceHome=pathname.match(/^\/(account|vendor|agent|admin)(?:\/|$)/)?.[0].replace(/\/$/,'')??'/account'
useEffect(()=>{const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>setSignedIn(!!session));return()=>subscription.unsubscribe()},[])
useEffect(()=>{db.auth.getSession().then(async({data:{session}})=>{if(!session)return setUnread(0);const r=await db.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',session.user.id).is('read_at',null);setUnread(r.count??0)})},[pathname])
useEffect(()=>{setOpen(false);window.scrollTo(0,0)
const t=setTimeout(()=>{const h=pathname==='/'?'':document.querySelector('h1')?.textContent;document.title=h?h+' | FUGA STORE':'FUGA STORE: products, services and properties'},600);return()=>clearTimeout(t)},[pathname])
useEffect(()=>{const k=(e:KeyboardEvent)=>e.key==='Escape'&&setOpen(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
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
{isAuthRoute||isResolvingMarketplaceSession?null:usesWorkspaceShell?<WorkspaceHeader home={workspaceHome}/>:<PublicHeader open={open} onToggle={()=>setOpen(!open)} unread={unread}/>}
<main id="main" className={usesWorkspaceShell?'workspace-main':isAuthRoute?'auth-main':''}><Boundary key={pathname}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/>
{(['product','service','property'] as const).flatMap(k=>[...[kinds[k].list,kinds[k].list+'/category/:slug'].map(p=><Route key={p} path={p} element={<List key={k} kind={k}/>}/>),<Route key={k} path={kinds[k].base+'/:id'} element={<Detail key={k} kind={k}/>}/>])}
{([['/login','login'],['/register','register'],['/forgot-password','forgot'],['/reset-password','reset'],['/verify-email','verify']] as const).map(([p,m])=><Route key={p} path={p} element={<Auth key={m} mode={m}/>}/>)}
{['account','vendor','agent','admin'].map(a=><Route key={a} path={a+'/*'} element={<Dash/>}/>)}
<Route path="/policies" element={<PolicyIndex/>}/>{Object.keys(DOCS).map(k=><Route key={k} path={'/'+k} element={<Doc id={k}/>}/>)}<Route path="/search" element={<Search/>}/><Route path="/checkout/done/:id" element={<Done/>}/><Route path="/seller/:id" element={<Seller/>}/><Route path="/help" element={<Help/>}/><Route path="/contact" element={<Contact/>}/><Route path="/cart" element={<Cart/>}/>
<Route path="*" element={<Message title="Page not found" text="Check the address or start again from the homepage."/>}/></Routes></Boundary></main>
{usesWorkspaceShell||isAuthRoute||isResolvingMarketplaceSession?null:<PublicFooter/>}</>}

createRoot(document.getElementById('root')!).render(<StrictMode>{import.meta.env.VITE_MAINTENANCE==='true'?<section className="wrap"><h1>FUGA STORE is being updated</h1><p>Please check back shortly.</p></section>:<BrowserRouter><App/></BrowserRouter>}</StrictMode>)
