import {useState} from 'react'
import {Link} from 'react-router-dom'

export type DemoKind='product'|'service'|'property'
type DemoVisual='kit'|'bag'|'repair'|'room'
export type DemoItem={
  id:string
  kind:DemoKind
  visual:DemoVisual
  title:string
  category:string
  description:string
  priceKobo:number|null
  stock:number|null
  location:string
  facts:string[]
  photoLabels:string[]
}

export const DEMO_ITEMS:DemoItem[]=[
  {id:'demo-study-kit',kind:'product',visual:'kit',title:'Campus Study Essentials Kit',category:'Books & study supplies',description:'An illustrative sample listing for a student study bundle, with notebooks, pens and everyday desk essentials.',priceKobo:1850000,stock:12,location:'Federal University Gashua',facts:['Study bundle','5 example gallery illustrations','Demo stock: 12'],photoLabels:['Complete set','Notebook view','Writing tools','Study desk','Side view']},
  {id:'demo-campus-backpack',kind:'product',visual:'bag',title:'Everyday Campus Backpack',category:'Bags & accessories',description:'An illustrative sample listing for a roomy campus backpack with padded straps and sections for books and a laptop.',priceKobo:2490000,stock:8,location:'Federal University Gashua',facts:['Everyday backpack','5 example gallery illustrations','Demo stock: 8'],photoLabels:['Front view','Back view','Pocket detail','In use','Side view']},
  {id:'demo-laptop-help',kind:'service',visual:'repair',title:'Laptop Setup & Repair',category:'Student technology services',description:'An illustrative sample service for laptop setup, software installation and basic troubleshooting. No real service request will be sent.',priceKobo:null,stock:null,location:'On-campus service example',facts:['Setup and troubleshooting','Request flow disabled in demo','Provider details are illustrative'],photoLabels:['Service desk','Laptop setup','Tool detail','Workspace','Service overview']},
  {id:'demo-student-room',kind:'property',visual:'room',title:'Furnished Student Room',category:'Student accommodation',description:'An illustrative sample accommodation listing showing a furnished student room. This is not a real property or offer to rent.',priceKobo:15000000,stock:null,location:'Gashua area example',facts:['Furnished room example','Monthly rent shown for demonstration','Inspection flow disabled in demo'],photoLabels:['Room overview','Sleeping area','Study corner','Window view','Interior detail']},
]

function DemoIllustration({item,variant=0}:{item:DemoItem,variant?:number}){
  const backgrounds=['#e8f4ff','#fff4bd','#e4ecff','#e1f4ec','#ffede2']
  const background=backgrounds[variant%backgrounds.length]
  const shift=[0,12,-10,8,-6][variant%5]
  return <svg className="demo-illustration" viewBox="0 0 800 600" role="img" aria-label={`${item.title}, ${item.photoLabels[variant%5]} demo illustration`}>
    <rect width="800" height="600" rx="28" fill={background}/>
    <circle cx={variant%2?675:118} cy="112" r="72" fill="#ffffff" opacity=".58"/>
    <path d="M0 470 Q180 390 360 470 T800 450 V600 H0Z" fill="#1b4fa3" opacity=".08"/>
    {item.visual==='kit'&&<g transform={`translate(${shift} 0)`}>
      <g transform="rotate(-8 315 320)"><rect x="176" y="185" width="210" height="250" rx="14" fill="#1b4fa3"/><rect x="195" y="205" width="172" height="208" rx="7" fill="#fff"/><path d="M214 250h132M214 276h132M214 302h100M214 354h132M214 380h114" stroke="#91acd3" strokeWidth="9" strokeLinecap="round"/></g>
      <g transform="rotate(8 510 300)"><rect x="430" y="210" width="135" height="205" rx="28" fill="#ffdf1b"/><rect x="452" y="231" width="92" height="138" rx="12" fill="#fff" opacity=".8"/><path d="M477 193v-22h42v22" fill="none" stroke="#1b4fa3" strokeWidth="13" strokeLinecap="round"/></g>
      <path d="M584 225l-78 220" stroke="#e0744e" strokeWidth="18" strokeLinecap="round"/><path d="M500 449l13-42 21 9z" fill="#17243b"/>
    </g>}
    {item.visual==='bag'&&<g transform={`translate(${shift} 0)`}>
      <path d="M290 210v-45c0-59 35-96 110-96s110 37 110 96v45" fill="none" stroke="#17243b" strokeWidth="28" strokeLinecap="round"/>
      <path d="M255 208q0-34 40-34h210q40 0 40 40v245q0 54-52 54H307q-52 0-52-54z" fill="#1b4fa3"/>
      <path d="M318 328q0-24 24-24h116q24 0 24 24v107q0 22-24 22H342q-24 0-24-22z" fill="#ffdf1b"/>
      <path d="M285 235v195m230-195v195" stroke="#aec7e9" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="400" cy="370" r="15" fill="#fff"/>
    </g>}
    {item.visual==='repair'&&<g transform={`translate(${shift} 0)`}>
      <path d="M190 220q0-28 32-28h356q32 0 32 28v208q0 28-32 28H222q-32 0-32-28z" fill="#17243b"/>
      <rect x="214" y="220" width="372" height="196" rx="8" fill="#b9ddff"/>
      <path d="M130 470h540l-42 40H172z" fill="#1b4fa3"/>
      <circle cx="402" cy="313" r="53" fill="#fff" opacity=".82"/><path d="M380 313h44m-22-22v44" stroke="#1b4fa3" strokeWidth="12" strokeLinecap="round"/>
      <path d="M610 205l58 58m-51-65l15-15q21-20 41 1t1 41l-15 15" fill="none" stroke="#e0744e" strokeWidth="18" strokeLinecap="round"/>
      <rect x="154" y="152" width="90" height="22" rx="11" transform="rotate(-28 154 152)" fill="#ffdf1b"/>
    </g>}
    {item.visual==='room'&&<g transform={`translate(${shift} 0)`}>
      <rect x="140" y="145" width="520" height="310" rx="12" fill="#fff" opacity=".9"/>
      <rect x="188" y="180" width="170" height="135" rx="8" fill="#b9ddff"/><path d="M273 180v135m-85-67h170" stroke="#fff" strokeWidth="12"/>
      <rect x="190" y="365" width="350" height="90" rx="14" fill="#1b4fa3"/><rect x="210" y="330" width="146" height="60" rx="18" fill="#ffdf1b"/><rect x="360" y="339" width="156" height="115" rx="14" fill="#6188c0"/>
      <rect x="480" y="230" width="110" height="20" rx="10" fill="#17243b"/><path d="M495 249v72m82-72v72" stroke="#17243b" strokeWidth="10"/>
      <rect x="569" y="314" width="44" height="66" rx="8" fill="#60a884"/><path d="M591 314v-34m0 16l-20-18m20 27l20-20" stroke="#60a884" strokeWidth="10" strokeLinecap="round"/>
    </g>}
    <rect x="28" y="535" width="222" height="38" rx="19" fill="#1b4fa3"/>
    <text x="50" y="560" fill="#fff" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="700">{item.photoLabels[variant%5]} · DEMO</text>
  </svg>
}

export function DemoCard({item}:{item:DemoItem}){
  const route=item.kind==='product'?`/product/${item.id}`:item.kind==='service'?`/services/${item.id}`:`/accommodation/${item.id}`
  const price=item.priceKobo===null?'Request a quote':item.kind==='property'?`${new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(item.priceKobo/100)} / month`:new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(item.priceKobo/100)
  return <li className="demo-card"><Link to={route}><div className="listing-image"><DemoIllustration item={item}/><span className="demo-tag">DEMO</span></div><div className="listing-meta"><small>{item.category}</small><h3>{item.title}</h3><span>{item.location}</span><strong>{price}</strong><em>{item.photoLabels.length} sample images</em></div></Link></li>
}

export function DemoGrid({items=DEMO_ITEMS}:{items?:DemoItem[]}){
  return <ul className="grid listing-grid demo-grid">{items.map(item=><DemoCard key={item.id} item={item}/>)}</ul>
}

export function DemoShowcase(){
  return <section className="demo-showcase"><div className="wrap"><div className="section-heading"><div><span className="eyebrow">Preview the experience</span><h2>Example campus listings</h2><p>Illustrations and details below are for demonstration only; they are not live listings.</p></div></div><DemoGrid/></div></section>
}

export function DemoDetail({item}:{item:DemoItem}){
  const [selected,setSelected]=useState(0)
  const price=item.priceKobo===null?'Request a quote':new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(item.priceKobo/100)+(item.kind==='property'?' / month':'')
  const browse=item.kind==='product'?'/marketplace':item.kind==='service'?'/services':'/accommodation'
  return <section className="wrap detail-page demo-detail">
    <div className="demo-notice"><strong>DEMO LISTING</strong><span>Sample content and illustrations only. No order, service request or inspection is submitted.</span></div>
    <div className="detail-heading"><span className="eyebrow">{item.category}</span><h1>{item.title}</h1></div>
    <div className="detail-layout"><div>
      <div className="demo-gallery"><div className="demo-gallery-main"><DemoIllustration item={item} variant={selected}/></div><div className="demo-thumbnails">{item.photoLabels.map((label,index)=><button key={label} type="button" className={index===selected?'selected':''} aria-label={`Show ${label}`} aria-pressed={index===selected} onClick={()=>setSelected(index)}><DemoIllustration item={item} variant={index}/><span>{label}</span></button>)}</div></div>
      <p className="demo-description">{item.description}</p><ul className="demo-facts">{item.facts.map(fact=><li key={fact}>{fact}</li>)}</ul>
    </div><aside className="detail-action"><span className="demo-tag large">DEMO ONLY</span><p className="detail-price">{price}</p><p>{item.location}</p><p>This example is not available to buy or book. Browse real listings to place an order or send a request.</p><Link className="btn btn-primary" to={browse}>Browse live listings</Link></aside></div>
  </section>
}
