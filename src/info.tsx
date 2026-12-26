import {useState,useEffect,FormEvent} from 'react'
import {Link,useParams,useNavigate} from 'react-router-dom'
import {db,naira} from './pages'
export const DOCS:Record<string,[string,string[]]>={
terms:['Terms of Service',[
'FUGA STORE connects customers with independent vendors, service providers and property agents. These terms apply to browsing, registration and transactions. By registering or placing an order you agree to the terms presented at that time. Optional marketing and tracking consent is separate.',
'Provide accurate information, keep your account secure and use the platform lawfully. You must be legally able to enter the relevant agreement. Eligibility and guardian arrangements for minors must be confirmed before launch.',
'Vendors are responsible for their goods and fulfilment; providers and agents for their services and listings. FUGA STORE provides marketplace tools and complaint support. Nothing excludes responsibilities or consumer rights that cannot legally be excluded. Prices and material conditions must be shown before commitment.',
'Nigerian law applies subject to mandatory rights and applicable jurisdiction. Material changes will be communicated before taking effect.']],
'account-rules':['Customer and Account Rules',[
'Customers may browse, save favourites, order products, request services and arrange inspections. Use your own account and accurate contact details. Do not share passwords, impersonate others, submit false evidence or misuse another person’s information.',
'Keep order references and communicate respectfully. Report suspicious listings or payment requests through support. Never share passwords, one-time codes or banking PINs with vendors or support.',
'Access may be restricted for credible fraud, abuse or policy violations. Where appropriate we will explain the reason and provide a way to request review. Request account closure through support; some records may need to be retained for legal or dispute purposes.']],
vendors:['Vendor Guide and Agreement',[
'Apply with accurate business, contact and requested verification details. Listing access begins after admin approval. Approval is not a guarantee of sales or endorsement of every product.',
'List only goods you are authorized to sell. Provide accurate titles, descriptions, prices in naira, stock, condition and limitations. Physical products are supported initially; books are excluded. Do not misrepresent availability, use stolen images or publish misleading discounts.',
'Upload 5-8 relevant WebP images, each below 1 MB. Preview, reorder and select a primary image. Remove or replace images that do not represent the item. Update stock promptly.',
'Review your suborders, verify actual receipt in your bank account before confirming payment, and record collection accurately. Bank changes require reverification. Respond to complaints and honour applicable returns and warranties. Do not pressure customers to bypass records or share private data.']],
'listing-rules':['Listing and Prohibited Content Standards',[
'Use clear descriptions including relevant size, colour, condition, compatibility and warranty. Show the full price and disclose delivery charges before commitment. Discounts must be genuine and show conditions and dates.',
'Do not list illegal, counterfeit, stolen or unsafe goods, misleading financial offers or items requiring authorization you do not hold. Admins may hide listings during review and remove them with a recorded reason. Contact support for correction or review.',
'Use only images and content you have permission to publish. Do not include private phone numbers, bank details or unrelated personal information in public listings. No fake reviews, artificial sales counts or deceptive claims.']],
payments:['Orders and Bank Transfers',[
'An order may include products from multiple vendors. Each vendor has a separate suborder and payment status. Customers see the relevant vendor’s verified bank details only for the pending suborder. Pay the amount shown using the order reference and submit requested evidence.',
'Payments go directly to vendors, not to FUGA STORE. A receipt is not confirmation. Vendors check their bank accounts and confirm receipt in the platform. Never pay an account sent through an unrelated message without verifying it against the order.',
'Stock is reserved for five days after order creation. Unpaid orders expire and reserved stock is released. Customers may cancel before payment confirmation, subject to handling any transfer already made. Vendors may reject eligible unpaid orders with a reason. If money was sent but not confirmed, contact support promptly before cancellation or repeat payment.',
'FUGA STORE records references, amounts, timestamps and confirmation. Do not submit false evidence or mark an unpaid order paid. Admins cannot inspect private bank statements.']],
delivery:['Collection and Delivery',[
'Within-campus collection is free. Vendors set the collection point and date where applicable. Outside-campus delivery fees must be confirmed by the vendor and disclosed before the customer agrees. No undisclosed charges should be added.',
'The customer receives a collection code for the combined order. The vendor or authorized admin validates it at handover and records the relevant suborder. The customer can confirm receipt. Do not share the code before collection.',
'Uncollected items may be transferred to admin storage after the applicable three-day period. The start of that period, reminders and storage arrangements must be communicated once approved. Contact support to arrange collection. No automatic fines, forfeiture or storage fees are established by this draft.']],
refunds:['Cancellation, Returns and Refunds',[
'Before payment confirmation, customers may cancel eligible orders in order details. If money has already been sent, contact the vendor or support to reconcile it. After confirmation, submit a complaint for a return, refund or other remedy rather than cancelling automatically.',
'Describe the issue, order reference and desired resolution. Where appropriate, provide photographs or evidence. Vendors should respond fairly and arrange an agreed refund directly to the customer, recording the outcome. FUGA STORE may assist but does not hold transferred funds.',
'Nothing removes statutory rights relating to defective, unsafe, misdescribed or otherwise qualifying goods and services. Return eligibility and reasonable timeframes depend on applicable law and circumstances. Additional voluntary return windows must be disclosed before purchase. No blanket no-refund rule applies.']],
'service-providers':['Service Provider Guide',[
'Describe the service, scope, location, expected timing and pricing approach accurately. Only offer work you are qualified and authorized to perform. Provider access and approval must follow the approved role model.',
'A customer submits a request; the provider accepts or rejects it and may issue a quote. The customer can accept, decline or negotiate, with a maximum of four negotiation rounds. Show full scope, price and material conditions before acceptance. Keep quote history.',
'An accepted quote changes only through a formal change request accepted by both parties. The provider marks work complete; the customer has 24 hours to confirm or report an issue. Payment is made directly to the provider after completion, and the provider separately confirms receipt. Do not treat silence as automatic acceptance until a rule is approved.',
'For partial work, rescheduling, cancellation or nonresponse, contact support and document the agreed outcome. Statutory remedies remain available.']],
'property-agents':['Property Agent Guide',[
'Apply for approval with accurate contact and verification information. Approved agents may list multiple properties they are authorized to advertise. Provide truthful location, rent, features, availability, photographs and inspection fee. Do not claim ownership or verification that has not been established.',
'Upload 5-8 optimized WebP images under 1 MB each. Mark properties unavailable as soon as rented. Remove misleading or duplicate listings. Admin may hide a property while investigating a report.',
'Customers see the inspection fee before requesting. The agent accepts or rejects based on availability, confirms the appointment and verifies direct payment in their bank account. A receipt alone is not proof. Keep appointment and payment statuses separate.',
'Do not request rental payments through the platform before inspection and acceptance. Report suspicious listings through support. Inspection fee cancellation and refund terms must be disclosed before payment and approved before launch.']],
privacy:['Privacy Policy',[
'Data controller: [legal operator name and business address]. Privacy contact: [email]. This policy covers accounts, listings, orders, services, inspections and support.',
'We collect account and contact details, role applications, listing information, order and payment references, evidence, support submissions and technical logs. Bank details and verification documents are restricted to authorized purposes. Do not submit unnecessary sensitive information.',
'We use data to provide accounts and transactions (contract), comply with legal obligations, prevent abuse and operate the platform where justified by legitimate interests, and send optional marketing or use nonessential tracking with consent. Assess each purpose and legal basis before processing.',
'Relevant vendors or agents receive information needed for their transactions. Hosting, database, email and storage providers process information on our behalf as applicable. We may disclose information when legally required. Identify actual providers, locations and lawful cross-border safeguards before launch.',
'Retain data only as needed for stated purposes and legal obligations. Publish a verified retention schedule for accounts, orders, verification documents, complaints and logs. You may request access, correction, deletion, restriction, portability or objection where applicable, withdraw consent, and complain to the Nigeria Data Protection Commission. Contact [privacy email]. We will verify identity proportionately and respond within applicable legal deadlines.',
'Explain any significant automated decision-making before introducing it and ensure a lawful basis and safeguards. We use access controls and protected storage, but cannot promise absolute security.']],
cookies:['Cookies and Tracking Policy',[
'Cookies and similar storage help operate FUGA STORE. Necessary items may support sign-in, session continuity, security, cart functions and saved privacy choices. The actual items, providers and durations must be documented before this policy takes effect.',
'Before this policy takes effect, optional analytics and marketing tracking must remain off until the visitor makes a specific choice. Offer Accept optional, Reject optional and Manage preferences with equally accessible controls and no preselected optional choices. Provide a footer Cookie settings control so users can change their choice.',
'For each actual cookie or similar tool, list its name, provider, purpose, category and expiry. Include local storage and third-party tracking where applicable. Do not claim analytics or advertising tools are used if they are not installed. Refusing optional cookies must not prevent core shopping.',
'Proposed banner: “We use essential storage to keep your account and shopping working. With your permission, optional analytics can help us improve the site. You can change your choice at any time.” Link to this policy and the privacy policy. Record consent choices and allow withdrawal before this policy takes effect.']],
'acceptable-use':['Acceptable Use and Content',[
'Use the platform respectfully. Do not engage in fraud, harassment, discrimination, threats, impersonation, spam, unauthorized access, scraping private information or attempts to bypass restrictions. Do not publish unlawful or misleading content or collect others’ personal data without permission.',
'You retain rights to content you own. By uploading listing content, you permit FUGA STORE to display and process it as needed to operate and promote the listing, subject to applicable law and your rights. Only upload content you are authorized to use.',
'Report infringement or unsafe listings with the listing link and relevant details. Admins may review, hide or remove content, with reasons recorded. Contact support for review. Do not publish another person’s private information in listings or complaints.']],
complaints:['Complaints and Moderation',[
'Start with the relevant order, service or property page and submit a complaint with a reference, description and desired outcome. You can also use the official support channel [contact]. Share only relevant evidence.',
'Complaint statuses are Pending, Under Review, Resolved and Rejected. Admins may request clarification, review records and communicate an outcome. A resolved status should explain what was done; a rejected status should give a reason where appropriate. A support request does not remove your right to approach a regulator or court.',
'Administrators may restrict accounts or hide listings where needed to protect users. Record the reason, actor and time. Provide a route to request review. Admins must not disclose private bank or identity information to unrelated users. Publish actual support hours and response targets only after approval.']]}
export const POLICY_GROUPS:[string,string[]][]=[
  ['Accounts and platform',['terms','account-rules','acceptable-use']],
  ['Marketplace and transactions',['vendors','listing-rules','payments','delivery','refunds']],
  ['Services and accommodation',['service-providers','property-agents']],
  ['Privacy and support',['privacy','cookies','complaints']],
]
export function PolicyIndex(){return <section className="wrap legal-page policy-index">
  <div className="page-heading"><span className="eyebrow">FUGA STORE policies</span><h1>Policies and guides</h1><p>Browse the rules and practical guidance for using FUGA STORE.</p></div>
  <p className="legal-notice"><strong>These documents are drafts for owner and Nigerian legal review. They are not yet in effect.</strong></p>
  <div className="policy-groups">{POLICY_GROUPS.map(([group,ids])=><section className="policy-group" key={group}>
    <h2>{group}</h2><ul>{ids.map(id=><li key={id}><Link to={'/'+id}><strong>{DOCS[id][0]}</strong><span>Read guide <span aria-hidden="true">→</span></span></Link></li>)}</ul>
  </section>)}</div>
</section>}
export function Doc({id}:{id:string}){const [t,ps]=DOCS[id];return <section className="wrap legal-page">
  <nav className="legal-breadcrumb" aria-label="Breadcrumb"><Link to="/policies">Policies and guides</Link><span aria-hidden="true">/</span><span>{t}</span></nav>
  <div className="page-heading"><span className="eyebrow">FUGA STORE policy</span><h1>{t}</h1></div>
  <p className="legal-notice"><strong>Draft 1.0, 24 December 2026. For owner and Nigerian legal review; not yet in effect. Complete placeholders and unresolved decisions before publication.</strong></p>
  <div className="legal-copy">{ps.map((p,i)=><article id={`section-${i+1}`} key={p}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><p>{p}</p></article>)}</div>
  <Link className="policy-back-link" to="/policies">Browse all policies and guides</Link>
</section>}
const faq=[['How do I create an account?','Register with email or Google.','/register'],['How do I pay for an order?','Transfer directly to the vendor, then submit your reference.','/account/orders'],['How do I sell?','Submit a vendor application.','/vendor/apply'],['How do services work?','Send a request and respond to the quote.','/services'],['How do inspections work?','Open a property and request an inspection.','/accommodation'],['How do I report a problem?','File a complaint from your account.','/account/complaints']]
export function Help(){const [q,setQ]=useState(''),hit=faq.filter(f=>(f[0]+f[1]).toLowerCase().includes(q.toLowerCase()));return <section className="wrap help-page"><div className="page-heading"><span className="eyebrow">Customer care</span><h1>How can we help?</h1><p>Answers and helpful links for shopping, selling and finding a place.</p></div><label className="help-search">Search questions<input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search help topics"/></label><div className="faq-list">{hit.map(([a,b,to])=><details key={a}><summary>{a}</summary><p>{b} <Link to={to}>Open page →</Link></p></details>)}{!hit.length&&<p>No questions match your search.</p>}</div></section>}
export function Contact(){const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,f=new FormData(form);if(f.get('website'))return;setBusy(true);const id=crypto.randomUUID()
const {error}=await db.from('contact_messages').insert({id,name:f.get('name'),email:f.get('email'),message:f.get('message')});setBusy(false)
if(error)return setMsg(error.code==='P0001'?error.message:'Not sent. Check your details and try again.');form.reset();setMsg('Message sent. Your reference: '+id)}
return <section className="wrap support-page"><div className="page-heading"><span className="eyebrow">We’re here to help</span><h1>Contact our team</h1><p>Send us a message and our campus support team will get back to you.</p></div><form onSubmit={send}><label>Name<input name="name" minLength={2} maxLength={80} required/></label><label>Email<input name="email" type="email" maxLength={120} required/></label><label>Message<textarea name="message" minLength={10} maxLength={2000} required/></label><input name="website" tabIndex={-1} autoComplete="off" hidden/><button className="btn" disabled={busy}>{busy?'Sending':'Send message'}</button></form><p className="status-message" role="status">{msg}</p></section>}
const read=():any[]=>{try{return JSON.parse(localStorage.getItem('cart')||'[]')}catch{return []}}
const write=(c:any[])=>{try{localStorage.setItem('cart',JSON.stringify(c));return true}catch{return false}}
export function Buy({item}:{item:any}){const [msg,setMsg]=useState(''),[areas,setAreas]=useState<any[]>([]),[quantity,setQuantity]=useState(1),[saved,setSaved]=useState(false)
useEffect(()=>{db.from('vendor_delivery_fees').select('area,fee_kobo').eq('vendor_id',item.vendor_id).order('fee_kobo').then(r=>setAreas(r.data??[]))},[item.vendor_id])
function add(){const amount=Number(quantity),stock=Number(item.stock_on_hand),cart=read(),existing=cart.find(i=>i.id===item.id)
if(!Number.isInteger(amount)||amount<1)return setMsg('Enter a quantity of at least one.')
if(!Number.isFinite(stock)||stock<1)return setMsg('This product is out of stock.')
const inCart=Number(existing?.qty??0)
if(!Number.isInteger(inCart)||inCart<0)return setMsg('Your cart has an invalid quantity. Remove the item and add it again.')
const available=Math.max(0,stock-inCart)
if(amount>available)return setMsg(available?`Only ${available} more available. Adjust the quantity or review your cart.`:'Your cart already has all available stock.')
if(existing)existing.qty+=amount
else cart.push({id:item.id,title:item.title,price:item.price_kobo,qty:amount,stock})
if(!write(cart))return setMsg('The cart could not be saved. Check your browser storage and try again.')
setMsg('Added to cart.')}
async function favorite(){const {data:{user}}=await db.auth.getUser()
if(!user)return setMsg('Sign in to save favourites.')
const {error}=await db.from('product_favourites').upsert({customer_id:user.id,product_id:item.id},{ignoreDuplicates:true})
if(!error)setSaved(true)
setMsg(error?'Not saved. Try again.':'Saved to favourites.')}
return <><p>{areas.length?`Campus collection, or delivery to ${areas.map(x=>`${x.area} (${naira(x.fee_kobo)})`).join(', ')}`:'Campus collection only'}</p>
<label>Quantity<input type="number" min="1" max={item.stock_on_hand} step="1" value={quantity} disabled={item.stock_on_hand<1} onChange={e=>setQuantity(Number(e.target.value))}/></label>
<button className="btn" disabled={item.stock_on_hand<1} onClick={add}>Add to cart</button>
<button className={`btn-secondary favourite-action${saved?' is-saved':''}`} type="button" aria-pressed={saved} onClick={favorite}><svg className="favourite-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>{saved?'Saved to favourites':'Save to favourites'}</button>
<p className={`status-message cart-feedback${msg==='Added to cart.'?' is-success':''}`} role="status" aria-live="polite">{msg}{msg==='Added to cart.'&&<span className="feedback-check" aria-hidden="true">✓</span>} <Link to="/cart">View cart</Link></p></>}
export function Cart(){const [c,setC]=useState(read),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[groups,setGroups]=useState<any[]>([]),[pick,setPick]=useState<Record<string,string>>({}),[address,setAddress]=useState(''),[tries,setTries]=useState(0),go=useNavigate()
const save=(n:any[])=>{if(!write(n))return setMsg('The cart could not be saved. Check your browser storage and try again.');setC(n);setMsg('')}
useEffect(()=>{if(!c.length)return setGroups([]);(async()=>{const p=await db.from('products').select('vendor_id').in('id',c.map(i=>i.id)),ids=[...new Set((p.data??[]).map(x=>x.vendor_id))]
const [f,n]=await Promise.all([db.from('vendor_delivery_fees').select('id,vendor_id,area,fee_kobo').in('vendor_id',ids),db.from('public_sellers').select('*').in('id',ids)])
setGroups(ids.map(id=>({id,name:n.data?.find(x=>x.id===id)?.name??'Vendor',areas:(f.data??[]).filter(x=>x.vendor_id===id)})))})()},[c.length,tries])
const chosen=groups.flatMap(g=>{const x=g.areas.find((x:any)=>x.id===pick[g.id]);return x?[{vendor_id:g.id,area_id:x.id,fee_kobo:x.fee_kobo}]:[]}),total=c.reduce((s,i)=>s+i.price*i.qty,0)+chosen.reduce((s,x)=>s+x.fee_kobo,0)
async function order(e:FormEvent){e.preventDefault();setBusy(true);const {data:{user}}=await db.auth.getUser();if(!user){setBusy(false);return setMsg('Sign in to place your order.')}
const {data,error}=await db.rpc('create_order_with_delivery',{p_items:c.map(i=>({id:i.id,qty:i.qty})),p_delivery:chosen,p_address:address});setBusy(false)
if(error){setTries(t=>t+1);return setMsg(error.code==='P0001'?error.message:'The order was not placed. Try again.')}
save([]);go('/checkout/done/'+data)}
return <section className="wrap cart-page"><div className="page-heading"><span className="eyebrow">Your basket</span><h1>Cart and checkout</h1><p>Review your items and choose collection or delivery before placing your order.</p></div>{!c.length&&<div className="empty-state"><h2>Your cart is empty</h2><p>Explore products from FUGA campus vendors and add something you need.</p><Link className="btn btn-primary" to="/marketplace">Browse products</Link></div>}
{c.map(i=><div className="rec" key={i.id}><Link to={'/product/'+i.id}>{i.title}</Link><label>Quantity<input type="number" min="1" max={i.stock} value={i.qty} onChange={e=>save(c.map(x=>x.id===i.id?{...x,qty:Math.max(1,Math.min(+e.target.value,i.stock))}:x))}/></label><button onClick={()=>save(c.filter(x=>x.id!==i.id))}>Remove</button></div>)}
{!!c.length&&<form onSubmit={order}>{groups.map(g=><fieldset className="rec" key={g.id}><legend>{g.name}</legend><label><input type="radio" name={g.id} checked={!pick[g.id]} onChange={()=>setPick({...pick,[g.id]:''})}/> Collect on campus</label>
{g.areas.map((x:any)=><label key={x.id}><input type="radio" name={g.id} checked={pick[g.id]===x.id} onChange={()=>setPick({...pick,[g.id]:x.id})}/> Deliver to {x.area}, {naira(x.fee_kobo)}</label>)}
{!g.areas.length&&<p>This vendor does not deliver outside FUGA.</p>}</fieldset>)}
{!!chosen.length&&<label>Delivery address and phone number<textarea required minLength={10} value={address} onChange={e=>setAddress(e.target.value)}/></label>}
<p><strong>Total {naira(total)}</strong>. You pay each vendor by bank transfer.</p><button className="btn" disabled={busy}>Place order</button></form>}<p role="status">{msg}</p>{msg.startsWith('Sign in')&&<p><Link to="/login?next=/cart">Sign in</Link></p>}<Link to="/account/orders">My orders</Link></section>}
export function Done(){const {id}=useParams(),[o,setO]=useState<any>(undefined)
useEffect(()=>{db.from('orders').select('order_number,total_kobo').eq('id',id!).maybeSingle().then(r=>setO(r.data))},[id])
return <section className="wrap checkout-done">{o===undefined?<p role="status">Loading your order</p>:!o?<><span className="eyebrow">Order update</span><h1>Order not found</h1><Link to="/account/orders">My orders</Link></>:<><span className="success-mark">✓</span><span className="eyebrow">Order confirmed</span><h1>Order placed</h1><p>Order {o.order_number}, total {naira(o.total_kobo)}.</p><p>Open My orders to see each vendor’s bank details. Transfer, then submit your reference. Unpaid stock is held for five days.</p><Link className="btn btn-primary" to="/account/orders">Go to My orders</Link></>}</section>}
