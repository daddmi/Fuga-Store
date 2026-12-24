import {useEffect,useState} from 'react'
import {db} from './pages'
export const TABLES={products:['product_images','product_id'],properties:['property_images','property_id']} as const
export const pic=(p:string)=>db.storage.from('listing-images').getPublicUrl(p).data.publicUrl
export async function shrink(f:File){const img=await createImageBitmap(f),k=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement('canvas')
c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d')!;x.fillStyle='#FFFFFF';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height)
const to=(t:string,q:number)=>new Promise<Blob|null>(r=>c.toBlob(r,t,q))
for(const q of [.75,.6,.45,.35]){let b=await to('image/webp',q);if(b?.type!=='image/webp')b=await to('image/jpeg',q);if(b&&b.size<500000)return b}
throw new Error('That photo is too large.')}
export function Photos({table,item,uid}:{table:keyof typeof TABLES,item:string,uid?:string}){
const [t,col]=TABLES[table],[list,setList]=useState<any[]>([]),[msg,setMsg]=useState(''),[selected,setSelected]=useState(0)
const load=async()=>{const {data,error}=await db.from(t).select('*').eq(col,item).order('sort_order');if(error){setMsg('Photos did not load. Try again.');return}setList(data??[])}
useEffect(()=>{let current=true;setSelected(0);db.from(t).select('*').eq(col,item).order('sort_order').then(({data,error})=>{if(!current)return;if(error){setMsg('Photos did not load. Try again.');return}setList(data??[])});return()=>{current=false}},[t,col,item])
async function add(files:File[]){setMsg('Uploading');let n=(list.at(-1)?.sort_order??-1)+1,main=!list.some(i=>i.is_primary)
try{for(const f of files.slice(0,8-list.length)){const b=await shrink(f),path=`${uid}/${item}/${crypto.randomUUID()}.${b.type==='image/webp'?'webp':'jpg'}`
const up=await db.storage.from('listing-images').upload(path,b,{contentType:b.type});if(up.error)throw up.error
const {error}=await db.from(t).insert({[col]:item,storage_path:path,sort_order:n++,is_primary:main,file_size:b.size});if(error){await db.storage.from('listing-images').remove([path]);throw error}
main=false}setMsg('Photos saved.')}catch(e:any){setMsg('Upload stopped: '+e.message)}load()}
async function earlier(n:number){const a=list[n],b=list[n-1];for(const [x,o] of [[a,b],[b,a]]){const {error}=await db.from(t).update({sort_order:o.sort_order}).eq('id',x.id);if(error){setMsg('Photo order did not change. Try again.');return}}await load()}
async function remove(i:any){const {error}=await db.from(t).delete().eq('id',i.id);if(error)return setMsg(error.message);const stored=await db.storage.from('listing-images').remove([i.storage_path]);if(stored.error)setMsg('Photo removed from the listing, but its stored image could not be deleted.');await load()}
async function cover(i:any){const cleared=await db.from(t).update({is_primary:false}).eq(col,item);if(cleared.error)return setMsg('Cover photo did not change. Try again.');const {error}=await db.from(t).update({is_primary:true}).eq('id',i.id);if(error)return setMsg('Cover photo did not change. Try again.');setMsg('Cover photo updated.');await load()}
const active=list[selected]??list[0],activeIndex=Math.max(0,list.indexOf(active))
return <><div className="photo-gallery" aria-label="Listing photos">{active?<><figure className="photo-main"><img src={pic(active.storage_path)} alt={`Listing photo ${activeIndex+1} of ${list.length}`} /></figure>{list.length>1&&<div className="photo-thumbnails" role="group" aria-label="Choose a listing photo">{list.map((photo,index)=><button key={photo.id} type="button" className={index===activeIndex?'selected':''} aria-label={`Show photo ${index+1}`} aria-pressed={index===activeIndex} onClick={()=>setSelected(index)}><img src={pic(photo.storage_path)} alt="" loading="lazy"/></button>)}</div>}{uid&&<div className="photo-controls"><button disabled={active.is_primary} onClick={()=>cover(active)}>{active.is_primary?'Cover photo':'Make cover'}</button>{activeIndex>0&&<button onClick={()=>earlier(activeIndex)}>Move photo earlier</button>}<button className="btn-danger" onClick={()=>remove(active)}>Remove photo</button></div>}</>:<p className="photo-empty">No photos have been added to this listing.</p>}</div>
{uid&&<><label>Add photos (up to 8)<input type="file" accept="image/*" multiple disabled={list.length>=8} onChange={e=>{add([...e.target.files!]);e.target.value=''}}/></label><p role="status">{msg}</p></>}</>}
