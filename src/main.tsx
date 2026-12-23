import {StrictMode,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,NavLink,useLocation} from 'react-router-dom'
import {Component,ReactNode} from 'react'
import './styles.css'
class Boundary extends Component<{children:ReactNode},{bad:boolean}>{state={bad:false};static getDerivedStateFromError(){return {bad:true}}
render(){return this.state.bad?<section className="wrap"><h1>Something went wrong</h1><p>Refresh the page to try again.</p><a className="btn" href="/">Go to homepage</a></section>:this.props.children}}
import {List,Detail,Auth,kinds,Featured,Search,SearchBox,Seller,db} from './pages'
import {Dash} from './dash'
import {Doc,DOCS,Help,Contact,Cart,Done} from './info'
import {DEMO_ITEMS,DemoDetail,DemoShowcase} from './demoCatalog'

const nav=[['/marketplace','Marketplace'],['/services','Services'],['/accommodation','Accommodation'],['/about','About'],['/cart','Cart'],['/account','Account']]
const paths=[['/marketplace','Buy products','Compare prices and stock from campus vendors.'],
['/services','Request a service','Describe the job, get a quote, then agree.'],
['/accommodation','Find a place','See rent and inspection fee before you ask to visit.']]
const steps=[['Products','Order, transfer directly to the vendor, then collect once payment is confirmed.'],
['Services','Send a request, agree a quote, and pay the provider after the work is done.'],
['Properties','Request an inspection and pay the inspection fee to the agent. Rent is not collected here.']]

function Home(){return <>
<section className="hero">
  <div className="hero-glow hero-glow-one"/>
  <div className="hero-glow hero-glow-two"/>
  <div className="wrap hero-inner">
    <div className="hero-copy">
      <span className="eyebrow">The campus marketplace</span>
      <h1>Everything you need, <em>right here.</em></h1>
      <p>Discover trusted products, dependable local services and comfortable accommodation across Federal University Gashua.</p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/marketplace">Explore marketplace <span aria-hidden="true">→</span></Link>
        <Link className="btn btn-quiet" to="/about">How it works</Link>
      </div>
      <div className="hero-proof">
        <span><strong>3</strong> ways to find what you need</span>
        <span><strong>100%</strong> local campus community</span>
      </div>
    </div>
    <div className="hero-panel">
      <div className="search-panel">
        <span className="panel-label">What are you looking for?</span>
        <SearchBox/>
      </div>
      <div className="quick-links">
        {paths.map(([to,t,d],index)=><Link className="quick-link" key={to} to={to}>
          <span className="quick-icon">{index===0?'01':index===1?'02':'03'}</span>
          <span><strong>{t}</strong><small>{d}</small></span>
          <b aria-hidden="true">↗</b>
        </Link>)}
      </div>
    </div>
  </div>
</section>
<section className="category-section">
  <div className="wrap">
    <div className="section-heading">
      <div><span className="eyebrow">Start exploring</span><h2>Shop by category</h2></div>
      <Link to="/marketplace">View all <span aria-hidden="true">→</span></Link>
    </div>
    <div className="category-grid">
      {[
        ['Electronics','Phones, laptops & accessories','/marketplace','01'],
        ['Fashion','Clothing & everyday style','/marketplace','02'],
        ['Books','Study materials & textbooks','/marketplace','03'],
        ['Services','Repairs, tutoring & more','/services','04'],
        ['Accommodation','Rooms, hostels & apartments','/accommodation','05'],
      ].map(([title,caption,to,number])=><Link className="category-card" key={title} to={to}>
        <span className="category-number">{number}</span><div><strong>{title}</strong><small>{caption}</small></div><span className="category-arrow">→</span>
      </Link>)}
    </div>
  </div>
</section>
<section className="featured-section"><Featured/></section>
<DemoShowcase/>
<section className="wrap process-section">
  <div className="section-heading">
    <div><span className="eyebrow">Simple & secure</span><h2>How FUGA STORE works</h2></div>
  </div>
  <div className="process-grid">{steps.map(([t,d],index)=><article className="process-card" key={t}>
    <span className="process-number">0{index+1}</span><h3>{t}</h3><p>{d}</p>
  </article>)}</div>
</section>
<section className="seller-section">
  <div className="wrap seller-grid">
    <article><span className="eyebrow">For campus entrepreneurs</span><h2>Turn what you offer into an opportunity.</h2><p>Apply with your business details. Listings open after approval.</p><Link className="btn btn-primary" to="/vendor/apply">Become a vendor <span aria-hidden="true">→</span></Link></article>
    <article><span className="eyebrow">For property agents</span><h2>Reach students looking for a place.</h2><p>Property agents apply and are reviewed before publishing listings.</p><Link className="btn btn-outline" to="/agent/apply">Become an agent <span aria-hidden="true">→</span></Link></article>
  </div>
</section>
<section className="trust-section"><div className="wrap trust-grid">
  <article><strong>Direct payments</strong><p>You pay vendors, providers or agents directly.</p></article>
  <article><strong>Clear confirmations</strong><p>Track payment and fulfilment activity in your account.</p></article>
  <article><strong>Built for FUGA</strong><p>Created around the needs of the FUGA community.</p></article>
</div></section>
</>}

function About(){return <section className="wrap"><h1>About FUGA STORE</h1>
<p className="lede">FUGA STORE is a modern campus marketplace for buying products, requesting services and finding properties around Federal University Gashua.</p>
<div className="about-grid"><article><span className="eyebrow">Customers</span><h2>Browse with confidence</h2><p>Find campus listings, save favourites, place orders and track requests from one account.</p></article><article><span className="eyebrow">Vendors & agents</span><h2>Grow your business</h2><p>Manage listings, orders, payment confirmations and customer activity from purpose-built dashboards.</p></article></div></section>}

function Message({title,text}:{title:string,text:string}){return <section className="wrap"><h1>{title}</h1><p>{text}</p><Link className="btn" to="/">Go to homepage</Link></section>}

function App(){
const [open,setOpen]=useState(false);const {pathname}=useLocation();const [unread,setUnread]=useState(0)
useEffect(()=>{db.auth.getSession().then(async({data:{session}})=>{if(!session)return setUnread(0);const r=await db.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',session.user.id).is('read_at',null);setUnread(r.count??0)})},[pathname])
useEffect(()=>{setOpen(false);window.scrollTo(0,0)
const t=setTimeout(()=>{const h=pathname==='/'?'':document.querySelector('h1')?.textContent;document.title=h?h+' | FUGA STORE':'FUGA STORE: products, services and properties'},600);return()=>clearTimeout(t)},[pathname])
useEffect(()=>{const k=(e:KeyboardEvent)=>e.key==='Escape'&&setOpen(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
return <><a className="skip" href="#main">Skip to content</a>
<div className="topline"><div className="wrap"><span>Federal University Gashua</span><Link to="/help">Need help?</Link></div></div>
<header><div className="wrap bar"><Link className="brand" to="/"><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="58" height="58"/><span><strong>FUGA STORE</strong><small>Shop · Sell · Service · Rent</small></span></Link>
<button className="menu" aria-expanded={open} aria-controls="nav" onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button>
<nav id="nav" className={open?'open':''}>{nav.filter(([to])=>to!=='/cart'&&to!=='/account').map(([to,l])=><NavLink key={to} to={to}>{l}</NavLink>)}
<Link className="nav-icon" to="/cart" aria-label="Cart"><span aria-hidden="true">▢</span><span className="nav-text">Cart</span></Link>
<Link className="nav-account" to="/account">Account{unread>0&&<b>{unread}</b>}</Link></nav></div></header>
<main id="main"><Boundary key={pathname}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/>
{DEMO_ITEMS.map(item=><Route key={item.id} path={`${item.kind==='product'?'/product':item.kind==='service'?'/services':'/accommodation'}/${item.id}`} element={<DemoDetail item={item}/>}/>)}
{(['product','service','property'] as const).flatMap(k=>[...[kinds[k].list,kinds[k].list+'/category/:slug'].map(p=><Route key={p} path={p} element={<List key={k} kind={k}/>}/>),<Route key={k} path={kinds[k].base+'/:id'} element={<Detail key={k} kind={k}/>}/>])}
{([['/login','login'],['/register','register'],['/forgot-password','forgot'],['/reset-password','reset'],['/verify-email','verify']] as const).map(([p,m])=><Route key={p} path={p} element={<Auth key={m} mode={m}/>}/>)}
{['account','vendor','agent','admin'].map(a=><Route key={a} path={a+'/*'} element={<Dash/>}/>)}
{Object.keys(DOCS).map(k=><Route key={k} path={'/'+k} element={<Doc id={k}/>}/>)}<Route path="/search" element={<Search/>}/><Route path="/checkout/done/:id" element={<Done/>}/><Route path="/seller/:id" element={<Seller/>}/><Route path="/help" element={<Help/>}/><Route path="/contact" element={<Contact/>}/><Route path="/cart" element={<Cart/>}/>
<Route path="*" element={<Message title="Page not found" text="Check the address or start again from the homepage."/>}/></Routes></Boundary></main>
<footer><div className="wrap footer-grid">
<div className="footer-brand"><img src="/school-logo.jpg" alt="Federal University Gashua emblem" width="54" height="54"/><div><strong>FUGA STORE</strong><p>Shop, sell, service and rent around Federal University Gashua.</p></div></div>
<div><strong>Explore</strong>{nav.slice(0,3).map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</div>
<div><strong>Support</strong>{[['/help','Help'],['/contact','Contact'],['/vendor/apply','Sell on FUGA'],['/agent/apply','List property']].map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</div>
<div><strong>Legal</strong>{Object.entries(DOCS).map(([k,v])=><Link key={k} to={'/'+k}>{v[0]}</Link>)}</div>
</div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} FUGA STORE</span><span>Federal University Gashua community</span></div></footer></>}

createRoot(document.getElementById('root')!).render(<StrictMode>{import.meta.env.VITE_MAINTENANCE==='true'?<section className="wrap"><h1>FUGA STORE is being updated</h1><p>Please check back shortly.</p></section>:<BrowserRouter><App/></BrowserRouter>}</StrictMode>)
