import {useEffect,useState,FormEvent} from 'react'
import {Link,useParams,useSearchParams,useNavigate} from 'react-router-dom'
import {Photos,TABLES,pic} from './photos'
import {Buy} from './info'
import {createClient} from '@supabase/supabase-js'

export const db=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
export const naira=(k:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN'}).format(k/100)
export const kinds={
product:{table:'products',live:'available',price:'price_kobo',list:'/marketplace',base:'/product',name:'Marketplace',none:'No products are listed yet.'},
service:{table:'service_listings',live:'published',price:'price_kobo',list:'/services',base:'/services',name:'Services',none:'No services are listed yet.'},
property:{table:'properties',live:'published',price:'rent_kobo',list:'/accommodation',base:'/accommodation',name:'Accommodation',none:'No properties are listed yet.'}}
type Kind=keyof typeof kinds
type Row=Record<string,any>
const price=(k:Kind,r:Row)=>r[kinds[k].price]==null?'Price by quotation':naira(r[kinds[k].price])
async function loadSellerNames(ids:(string|undefined)[]){
const unique=Array.from(new Set(ids.filter((id):id is string=>typeof id==='string'&&id.length>0)))
if(!unique.length)return {names:{},error:false}
const {data,error}=await db.from('public_sellers').select('id,name').in('id',unique)
return {names:Object.fromEntries((data??[]).map(x=>[x.id,x.name])),error:!!error}}
function ListingSkeletons({label}:{label:string}){return <><p className="sr-only" role="status">{label}</p><ul className="grid listing-grid skeleton-grid" aria-hidden="true">{Array.from({length:3},(_,i)=><li className="listing-skeleton" key={i}><div className="skeleton-photo skel"/><div className="listing-meta"><span className="skeleton-line skel"/><span className="skeleton-line skel"/><span className="skeleton-line skel"/></div></li>)}</ul></>}

export function ListingCard({kind,item,image,seller,sellerError=false}:{kind:Kind,item:Row,image?:string,seller?:string,sellerError?:boolean}){
const c=kinds[kind],sellerLabel=sellerError?'Seller details could not be loaded':seller?`By ${seller}`:'Seller details unavailable'
return <li><Link to={`${c.base}/${item.id}`}><div className="listing-image">{image?<img src={pic(image)} alt="" loading="lazy" decoding="async"/>:<span>No photo available</span>}</div><div className="listing-meta"><h3>{item.title}</h3><span className="listing-seller">{sellerLabel}</span><strong>{price(kind,item)}</strong>
{kind==='product'&&<span className={`listing-stock${item.stock_on_hand>0?'':' is-out'}`}>{item.stock_on_hand>0?`${item.stock_on_hand} in stock`:'Out of stock'}</span>}
{kind==='property'&&<span>{item.location}. Inspection fee {naira(item.inspection_fee_kobo)}</span>}</div></Link></li>}

export function List({kind}:{kind:Kind}){
const c=kinds[kind],{slug}=useParams(),go=useNavigate(),[p,setP]=useSearchParams()
const q=p.get('q')??'',max=p.get('max')??'',sort=p.get('sort')??'new',stock=p.get('stock')??''
const [cats,setCats]=useState<Row[]|null>(null),[categoryError,setCategoryError]=useState(false),[rows,setRows]=useState<Row[]>([]),[total,setTotal]=useState(0),[state,setState]=useState('loading'),[size,setSize]=useState(12),[tries,setTries]=useState(0),[names,setNames]=useState<Row>({}),[sellerError,setSellerError]=useState(false),[img,setImg]=useState<Row>({})
useEffect(()=>{if(kind==='service'||!rows.length)return;const [t,col]=TABLES[c.table as keyof typeof TABLES];db.from(t).select('*').in(col,rows.map(r=>r.id)).order('sort_order').then(x=>{const m:Row={};for(const i of (x.data??[]).sort((a,b)=>+b.is_primary-+a.is_primary))m[i[col]]??=i.storage_path;setImg(m)})},[rows])
useEffect(()=>{let current=true;setSellerError(false)
loadSellerNames(rows.map(r=>r.vendor_id??r.agent_id)).then(r=>{if(!current)return;setNames(r.names);setSellerError(r.error)})
return()=>{current=false}},[rows])
useEffect(()=>{let current=true;setCats(null);setCategoryError(false)
void db.from('categories').select('id,name,slug').eq('type',kind).eq('active',true).order('name').then(({data,error})=>{if(!current)return;if(error){setCats([]);setCategoryError(true);return}setCats(data??[])})
return()=>{current=false}},[kind])
useEffect(()=>{if(!cats)return
let current=true;setState('loading')
const t=setTimeout(async()=>{
let s=db.from(c.table).select('*',{count:'exact'}).eq('status',c.live)
const safe=q.replace(/[%_,()\\*]/g,' ').trim()
if(safe)s=kind==='property'?s.or(`title.ilike.%${safe}%,location.ilike.%${safe}%,property_type.ilike.%${safe}%`):s.ilike('title',`%${safe}%`)
if(slug){const id=cats.find(x=>x.slug===slug)?.id;if(!id){setRows([]);setTotal(0);setState('ok');return}s=s.eq('category_id',id)}
if(+max>0)s=s.lte(c.price,Math.round(+max*100))
if(stock)s=s.gt('stock_on_hand',0)
const {data,count,error}=await s.order(sort==='new'?'created_at':c.price,{ascending:sort==='low'}).range(0,size-1)
if(!current)return
if(error)return setState('error')
setRows(data??[]);setTotal(count??0);setState('ok')},300)
return()=>{current=false;clearTimeout(t)}},[cats,slug,q,max,sort,stock,size,tries])
const set=(k:string,v:string)=>{const n=new URLSearchParams(p);v?n.set(k,v):n.delete(k);setP(n,{replace:true})}
const category=cats?.find(x=>x.slug===slug),categoryLinks=cats?.slice(0,7)??[]
if(category&&!categoryLinks.some(x=>x.id===category.id))categoryLinks.push(category)
return <section className="wrap listing-page"><div className="listing-heading"><span className="eyebrow">Campus marketplace</span><h1>{category?.name??c.name}</h1><p>Browse real listings from campus sellers. Search by name, or narrow by price, stock and category.</p></div>
{categoryError&&<p role="alert">Categories could not be loaded. Listings are still available; refresh to try category filters again.</p>}
{categoryLinks.length>0&&<nav className="category-chips" aria-label="Browse marketplace categories"><Link className={!slug?'category-chip active':''} aria-current={!slug?'page':undefined} to={c.list}>All items</Link>{categoryLinks.map(x=><Link className={`category-chip${slug===x.slug?' active':''}`} aria-current={slug===x.slug?'page':undefined} key={x.id} to={`${c.list}/category/${x.slug}`}>{x.name}</Link>)}</nav>}
<div className="listing-toolbar"><label>Search listings<input type="search" value={q} onChange={e=>set('q',e.target.value)} placeholder={`Search ${c.name.toLowerCase()}`}/></label>
<details><summary>Filters and sorting</summary>
<label>Category<select value={slug??''} onChange={e=>go((e.target.value?`${c.list}/category/${e.target.value}`:c.list)+'?'+p)}><option value="">All</option>{cats?.map(x=><option key={x.id} value={x.slug}>{x.name}</option>)}</select></label>
<label>Highest price (naira)<input type="number" min="0" value={max} onChange={e=>set('max',e.target.value)}/></label>
<label>Sort<select value={sort} onChange={e=>set('sort',e.target.value)}><option value="new">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></label>
{kind==='product'&&<label><input type="checkbox" checked={!!stock} onChange={e=>set('stock',e.target.checked?'1':'')}/> In stock only</label>}
<Link to={c.list}>Clear filters</Link></details></div>
{state==='loading'&&<ListingSkeletons label="Loading listings"/>}
{state==='error'&&<p role="alert">Listings did not load. <button onClick={()=>setTries(tries+1)}>Try again</button></p>}
{state==='ok'&&!rows.length&&<div className="empty-state"><h2>{q||max||stock||slug?'No listings match these filters.':c.none}</h2><p>{q||max||stock||slug?'Clear the search and filters to see all available listings.':'Check again later, or apply to list something for the FUGA community.'}</p>{q||max||stock||slug?<Link className="btn btn-secondary" to={c.list}>Clear filters</Link>:<Link className="btn btn-secondary" to={kind==='property'?'/agent/apply':'/vendor/apply'}>{kind==='property'?'List a property':'Apply as a vendor'}</Link>}</div>}
{state==='ok'&&<ul className="grid listing-grid">{rows.map(r=><ListingCard key={r.id} kind={kind} item={r} image={img[r.id]} seller={names[r.vendor_id??r.agent_id]} sellerError={sellerError}/>)}</ul>}
{state==='ok'&&rows.length<total&&<button className="btn" onClick={()=>setSize(size+12)}>Load more</button>}
</section>}

export function Detail({kind}:{kind:Kind}){
const c=kinds[kind],{id}=useParams(),[r,setR]=useState<Row|null>(null),[state,setState]=useState('loading'),[seller,setSeller]=useState(''),[category,setCategory]=useState<{name:string,slug:string}|null>(null),[categoryState,setCategoryState]=useState<'none'|'loading'|'ready'|'error'>('none')
useEffect(()=>{const s=r?.vendor_id??r?.agent_id;if(s)db.from('public_sellers').select('name').eq('id',s).maybeSingle().then(x=>setSeller(x.data?.name??''))},[r])
useEffect(()=>{setState('loading');db.from(c.table).select('*').eq('id',id!).eq('status',c.live).maybeSingle().then(({data,error})=>{setR(data);setState(data?'ok':error&&error.code!=='22P02'?'error':'gone')})},[id])
useEffect(()=>{if(!r?.category_id){setCategory(null);setCategoryState('none');return}
let current=true;setCategory(null);setCategoryState('loading')
void db.from('categories').select('name,slug').eq('id',r.category_id).maybeSingle().then(({data,error})=>{if(!current)return;if(error){setCategoryState('error');return}if(!data){setCategoryState('none');return}setCategory(data);setCategoryState('ready')})
return()=>{current=false}},[r?.category_id])
if(!r||state!=='ok')return <section className="wrap"><p role="status">{state==='loading'?'Loading':state==='error'?'This page did not load. Refresh to try again.':'This listing is not available.'}</p><Link to={c.list}>Back to {c.name.toLowerCase()}</Link></section>
return <section className="wrap detail-page"><div className="detail-heading"><span className="eyebrow">{c.name}</span><h1>{r.title}</h1></div><div className="detail-layout"><div>{kind!=='service'&&<Photos table={c.table as 'products'|'properties'} item={r.id}/>}<p><strong className="detail-price">{price(kind,r)}</strong></p>{categoryState==='loading'?<p className="detail-category" role="status">Loading category…</p>:categoryState==='error'?<p className="detail-category" role="alert">Category details could not be loaded.</p>:category?<p className="detail-category">Category <Link to={`${c.list}/category/${category.slug}`}>{category.name}</Link></p>:r.category_id&&<p className="detail-category">Category unavailable</p>}{seller&&<p>Listed by <Link to={'/seller/'+(r.vendor_id??r.agent_id)}>{seller}</Link></p>}
{kind==='product'&&<p>{r.stock_on_hand>0?`${r.stock_on_hand} in stock`:'Out of stock'}</p>}
{kind==='property'&&<><p>{r.property_type}, {r.location}. Inspection fee: {naira(r.inspection_fee_kobo)}</p><ul>{r.features.map((f:unknown,i:number)=><li key={i}>{String(f)}</li>)}</ul></>}
<p>{r.description}</p></div><aside className="detail-action"><p><a href={'https://wa.me/?text='+encodeURIComponent(r.title+' '+location.href)} target="_blank" rel="noreferrer">Share on WhatsApp</a></p>{kind==='product'?<Buy key={r.id} item={r}/>:<Ask key={r.id} kind={kind} item={r}/>}</aside></div></section>}

function Ask({kind,item}:{kind:Kind,item:Row}){
const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[ref,setRef]=useState('')
async function send(e:FormEvent<HTMLFormElement>){e.preventDefault()
const f=new FormData(e.currentTarget),{data:{user}}=await db.auth.getUser()
if(!user)return setMsg('Sign in to send this request.')
setBusy(true);setMsg('')
const at=f.get('at') as string,when=at?new Date(at).toISOString():null,service=kind==='service'
const {data,error}=await db.from(service?'service_requests':'property_inspections').insert(service?{customer_id:user.id,service_listing_id:item.id,request_details:f.get('details'),preferred_at:when,status:'requested'}:{customer_id:user.id,property_id:item.id,requested_at:when,inspection_fee_kobo:item.inspection_fee_kobo,status:'requested',payment_status:'pending'}).select('id').single()
setBusy(false);error?setMsg('The request was not sent. Check your details and try again.'):setRef(data.id)}
if(ref)return <p role="status">Request sent. Keep this reference: {ref}</p>
return <form onSubmit={send}><h2>{kind==='service'?'Request this service':'Request inspection'}</h2>
{kind==='service'&&<label>What do you need?<textarea name="details" required/></label>}
<label>Preferred date and time<input type="datetime-local" name="at" required/></label>
<button className="btn" disabled={busy}>{busy?'Sending':'Send request'}</button>
<p role="alert">{msg}</p>{msg.startsWith('Sign in')&&<Link to={'/login?next='+location.pathname}>Sign in</Link>}</form>}

const titles={login:'Sign in',register:'Create account',forgot:'Reset your password',reset:'Set a new password',verify:'Verify your email'}
export function Auth({mode}:{mode:keyof typeof titles}){
const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[show,setShow]=useState(false),[sent,setSent]=useState(''),go=useNavigate(),next=new URLSearchParams(location.search).get('next'),safe=next&&/^\/(?!\/)/.test(next)?next:'/account'
async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMsg('')
const v=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>,o=location.origin
const {error}=mode==='login'?await db.auth.signInWithPassword({email:v.email,password:v.password}):mode==='register'?await db.auth.signUp({email:v.email,password:v.password,options:{emailRedirectTo:o+'/account',data:{first_name:v.first_name,last_name:v.last_name,phone:v.phone,terms_version:'0.1-draft'}}}):mode==='forgot'?await db.auth.resetPasswordForEmail(v.email,{redirectTo:o+'/reset-password'}):mode==='verify'?await db.auth.resend({type:'signup',email:v.email}):await db.auth.updateUser({password:v.password})
setBusy(false)
if(error)return setMsg(error.message)
if(mode==='login')return go(safe)
if(mode==='register')setSent(v.email)
setMsg({register:'Check your email for a confirmation link.',forgot:'If that email has an account, a reset link is on its way.',reset:'Password updated.',verify:'If the account needs verification, a new link is on its way.'}[mode])}
const field=(name:string,label:string,type='text')=><label>{label}<input name={name} type={type} required/></label>
return <section className="auth-page"><div className="auth-layout">
<div className="auth-panel"><Link className="auth-brand" to="/"><img src="/school-logo.jpg" alt="Federal University Gashua emblem"/><span>FUGA STORE<small>Federal University Gashua</small></span></Link>
<div className="auth-content"><h1>{titles[mode]}</h1>
<p className="auth-intro">{mode==='register'?'Join your campus marketplace to shop, sell and connect.':mode==='login'?'Welcome back. Sign in to manage your campus marketplace activity.':'Securely manage access to your FUGA STORE account.'}</p>
<form onSubmit={send}>
{mode==='register'&&<>{field('first_name','First name')}{field('last_name','Last name')}{field('phone','Phone number','tel')}</>}
{mode!=='reset'&&field('email','Email','email')}
{mode!=='forgot'&&mode!=='verify'&&<><label>Password{mode!=='login'&&' (8 characters or more)'}<input name="password" type={show?'text':'password'} minLength={mode==='login'?undefined:8} required/></label><button type="button" onClick={()=>setShow(!show)}>{show?'Hide password':'Show password'}</button></>}
{mode==='register'&&<label><input type="checkbox" required/> I accept the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link></label>}
<button className="btn" disabled={busy}>{busy?'Please wait':titles[mode]}</button></form>
{(mode==='login'||mode==='register')&&<><button onClick={async()=>{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+safe}});if(error)setMsg(error.message)}}>Continue with Google</button><p>Continuing with Google means you accept the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</p></>}
<p role="status">{msg}</p>
{sent&&<button onClick={async()=>{const {error}=await db.auth.resend({type:'signup',email:sent});setMsg(error?error.message:'Confirmation email sent again.')}}>Resend email</button>}
<p><Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create account':'Back to sign in'}</Link></p>
{(mode==='login'||mode==='reset')&&<Link to="/forgot-password">{mode==='login'?'Forgot password?':'Request a new reset link'}</Link>}
<Link className="auth-marketplace-link" to="/marketplace">Back to marketplace</Link></div></div></div></section>}


export function Featured(){
const [rows,setRows]=useState<Row[]>([]),[images,setImages]=useState<Row>({}),[names,setNames]=useState<Row>({}),[sellerError,setSellerError]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(false),[tries,setTries]=useState(0)
useEffect(()=>{let current=true;setLoading(true);setError(false)
db.from('featured_products').select('products(*)').limit(6).then(r=>{if(!current)return;if(r.error){setError(true);setRows([])}else setRows((r.data??[]).map((x:Row)=>x.products).filter((p:Row|null)=>p?.status==='available'));setLoading(false)})
return()=>{current=false}},[tries])
useEffect(()=>{if(!rows.length)return
let current=true;const [table,col]=TABLES.products
db.from(table).select('*').in(col,rows.map(r=>r.id)).order('sort_order').then(r=>{if(!current)return;const m:Row={};for(const image of (r.data??[]).sort((a,b)=>+b.is_primary-+a.is_primary))m[image[col]]??=image.storage_path;setImages(m)})
return()=>{current=false}},[rows])
useEffect(()=>{let current=true;setSellerError(false)
loadSellerNames(rows.map(r=>r.vendor_id)).then(r=>{if(!current)return;setNames(r.names);setSellerError(r.error)})
return()=>{current=false}},[rows])
return <div className={`wrap${!loading&&!error&&!rows.length?' featured-empty':''}`}><div className="section-heading"><div><span className="eyebrow">Campus marketplace</span><h2>Featured on FUGA</h2></div><Link to="/marketplace">Browse all <span aria-hidden="true">→</span></Link></div>{loading?<ListingSkeletons label="Loading featured products"/>:error?<div className="featured-error" role="alert"><p>Featured products could not load.</p><button className="btn btn-secondary" onClick={()=>setTries(x=>x+1)}>Try again</button></div>:rows.length?<ul className="grid listing-grid">{rows.map(p=><ListingCard key={p.id} kind="product" item={p} image={images[p.id]} seller={names[p.vendor_id]} sellerError={sellerError}/>)}</ul>:<div className="empty-featured"><p>No featured products are available yet.</p><Link className="btn btn-primary" to="/marketplace">Browse marketplace</Link></div>}</div>}
export const SearchBox=()=><form action="/search"><label><span className="sr-only">Search products, services and properties</span><input type="search" name="q" required placeholder="Search products, services or places"/></label><button className="btn btn-primary" type="submit">Search</button></form>
export function Search(){const [p]=useSearchParams(),q=(p.get('q')??'').replace(/[%_,()\\*]/g,' ').trim(),[res,setRes]=useState<[Kind,Row[]][]|null>(null),[bad,setBad]=useState(false)
useEffect(()=>{if(!q)return setRes([]);Promise.all((Object.keys(kinds) as Kind[]).map(async k=>{const r=await db.from(kinds[k].table).select('*').eq('status',kinds[k].live).ilike('title',`%${q}%`).limit(6);if(r.error)setBad(true);return [k,r.data??[]] as [Kind,Row[]]})).then(setRes)},[q])
return <section className="wrap search-page"><div className="page-heading"><span className="eyebrow">Discover FUGA</span><h1>Search</h1><p>Find products, services and places around campus.</p></div><div className="search-field"><SearchBox/></div>{bad?<p role="alert">Search did not complete. Try again.</p>:!res?<p role="status">Searching</p>:q&&res.every(x=>!x[1].length)?<div className="empty-state"><h2>No results for “{q}”.</h2><p>Try a different search term or browse a category.</p><Link className="btn btn-primary" to="/marketplace">Explore products</Link></div>:<>{res.filter(x=>x[1].length).map(([k,rows])=><div className="search-kind" key={k}><div className="section-heading"><h2>{kinds[k].name}</h2><Link to={kinds[k].list}>Browse all →</Link></div><ul className="grid listing-grid">{rows.map(r=><li key={r.id}><Link to={kinds[k].base+'/'+r.id}><div className="listing-image"><span>{k==='product'?'Product':k==='service'?'Service':'Property'}</span></div><div className="listing-meta"><h3>{r.title}</h3><span>Campus listing</span><strong>{price(k,r)}</strong></div></Link></li>)}</ul></div>)}</>}</section>}
export function Seller(){const {id}=useParams(),[d,setD]=useState<{name?:string,rows:[Kind,Row[]][]}|null>(null)
useEffect(()=>{(async()=>{const n=await db.from('public_sellers').select('name').eq('id',id!).maybeSingle()
const rows=await Promise.all((Object.keys(kinds) as Kind[]).map(async k=>[k,(await db.from(kinds[k].table).select('*').eq(k==='property'?'agent_id':'vendor_id',id!).eq('status',kinds[k].live).limit(24)).data??[]] as [Kind,Row[]]));setD({name:n.data?.name,rows})})()},[id])
if(!d)return <p className="wrap" role="status">Loading seller</p>
return <section className="wrap seller-page"><div className="page-heading"><span className="eyebrow">Campus seller</span><h1>{d.name??'Seller not found'}</h1><p>Explore products and services available from this campus business.</p></div>{d.name&&d.rows.filter(x=>x[1].length).map(([k,rows])=><div className="search-kind" key={k}><div className="section-heading"><h2>{kinds[k].name}</h2></div><ul className="grid listing-grid">{rows.map(r=><li key={r.id}><Link to={kinds[k].base+'/'+r.id}><div className="listing-image"><span>{k==='product'?'Product':k==='service'?'Service':'Property'}</span></div><div className="listing-meta"><h3>{r.title}</h3><span>Campus listing</span><strong>{price(k,r)}</strong></div></Link></li>)}</ul></div>)}</section>}
