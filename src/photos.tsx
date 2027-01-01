import {useEffect,useState} from 'react'
import {db} from './pages'

export const TABLES={products:['product_images','product_id'],properties:['property_images','property_id']} as const
type ListingTable=keyof typeof TABLES
type Photo={id:string,storage_path:string,sort_order:number,is_primary:boolean,file_size?:number}
const acceptedTypes=new Set(['image/jpeg','image/png','image/webp'])
const fileKey=(file:File)=>`${file.name}:${file.size}:${file.lastModified}`
const acceptedLabel='Choose JPEG, PNG or WebP images.'
export const pic=(path:string)=>db.storage.from('listing-images').getPublicUrl(path).data.publicUrl

export async function shrink(file:File){
if(!acceptedTypes.has(file.type))throw new Error(acceptedLabel)
let image:ImageBitmap
try{image=await createImageBitmap(file)}catch{throw new Error('This image could not be opened. Choose a valid JPEG, PNG or WebP image.')}
const scale=Math.min(1,1000/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale))
const context=canvas.getContext('2d')
if(!context){image.close();throw new Error('Image compression is unavailable in this browser.')}
context.fillStyle='#FFFFFF';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);image.close()
const toBlob=(type:string,quality:number)=>new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,type,quality))
for(const quality of [.78,.62,.48,.35]){
let blob=await toBlob('image/webp',quality)
if(blob?.type!=='image/webp')blob=await toBlob('image/jpeg',quality)
if(blob&&blob.size<1000000)return blob
}
throw new Error('The image could not be compressed below 1 MB. Choose a smaller image.')
}

export function ImagePicker({files,onChange,max=8,min=0,disabled=false,blockedKeys=[]}:{files:File[],onChange:(files:File[])=>void,max?:number,min?:number,disabled?:boolean,blockedKeys?:string[]}){
const [error,setError]=useState(''),[previews,setPreviews]=useState<string[]>([])
useEffect(()=>{const urls=files.map(file=>URL.createObjectURL(file));setPreviews(urls);return()=>urls.forEach(URL.revokeObjectURL)},[files])
function add(selected:FileList|null){if(!selected)return
const next=[...files],known=new Set([...files.map(fileKey),...blockedKeys]);let issue=''
for(const file of Array.from(selected)){
if(!acceptedTypes.has(file.type)){issue=acceptedLabel;continue}
const key=fileKey(file)
if(known.has(key)){issue='This image is already selected.';continue}
if(next.length>=max){issue=`You can select up to ${max} images for this listing.`;continue}
known.add(key);next.push(file)
}
onChange(next);setError(issue)}
function replace(index:number,selected:FileList|null){const file=selected?.[0];if(!file)return
if(!acceptedTypes.has(file.type)){setError(acceptedLabel);return}
if(blockedKeys.includes(fileKey(file))){setError('This image has already been uploaded for this listing.');return}
if(files.some((current,i)=>i!==index&&fileKey(current)===fileKey(file))){setError('This image is already selected.');return}
onChange(files.map((current,i)=>i===index?file:current));setError('')}
function move(index:number,delta:number){const next=[...files],[target]=next.splice(index,1);next.splice(index+delta,0,target);onChange(next)}
return <div className="image-picker">
<label className="image-picker-add">Choose images
<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={disabled||files.length>=max} onChange={event=>{add(event.target.files);event.target.value=''}}/>
</label>
{min>0&&<p className="image-picker-hint">Select {min}–{max} images. Images are compressed before upload and must be below 1 MB each.</p>}
{files.length>0&&<ul className="image-picker-list">{files.map((file,index)=><li key={fileKey(file)}><img src={previews[index]} alt={`Selected image ${index+1}: ${file.name}`} loading="lazy"/><span>{file.name}</span><div className="image-picker-controls">
<button type="button" disabled={disabled||index===0} onClick={()=>move(index,-1)} aria-label={`Move image ${index+1} earlier`}>Move earlier</button>
<button type="button" disabled={disabled||index===files.length-1} onClick={()=>move(index,1)} aria-label={`Move image ${index+1} later`}>Move later</button>
<label className="image-picker-replace">Replace<input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={event=>{replace(index,event.target.files);event.target.value=''}}/></label>
<button type="button" disabled={disabled} onClick={()=>{onChange(files.filter((_,i)=>i!==index));setError('')}}>Remove</button>
</div></li>)}</ul>}
{error&&<p role="alert">{error}</p>}
{min>0&&files.length<min&&<p className="image-picker-count" role="status">{files.length} of at least {min} images selected.</p>}
</div>
}

export async function uploadPhotos({table,item,uid,files,onProgress}:{table:ListingTable,item:string,uid:string,files:File[],onProgress?:(current:number,total:number,phase:string)=>void}){
if(!files.length)throw new Error('Select at least one image.')
if(files.length>8)throw new Error('A listing can have no more than 8 images.')
if(table==='products'&&files.length<5)throw new Error('A product needs 5–8 images.')
if(new Set(files.map(fileKey)).size!==files.length)throw new Error('Remove duplicate images before uploading.')
const [relation,foreignKey]=TABLES[table],stored:string[]=[],inserted:string[]=[]
try{
for(let index=0;index<files.length;index++){
onProgress?.(index+1,files.length,'Compressing')
const blob=await shrink(files[index]),extension=blob.type==='image/webp'?'webp':'jpg',path=`${uid}/${item}/${crypto.randomUUID()}.${extension}`
onProgress?.(index+1,files.length,'Uploading')
const upload=await db.storage.from('listing-images').upload(path,blob,{contentType:blob.type})
if(upload.error)throw upload.error
stored.push(path)
const {error}=await db.from(relation).insert({[foreignKey]:item,storage_path:path,sort_order:index,is_primary:index===0,file_size:blob.size})
if(error)throw error
inserted.push(path)
}
}catch(error){
const cleanupErrors:string[]=[]
for(const path of inserted){const result=await db.from(relation).delete().eq(foreignKey,item).eq('storage_path',path);if(result.error)cleanupErrors.push('a photo record could not be removed')}
if(stored.length){const result=await db.storage.from('listing-images').remove(stored);if(result.error)cleanupErrors.push('an uploaded file could not be removed')}
const reason=error instanceof Error?error.message:'An image could not be uploaded.'
throw new Error(cleanupErrors.length?`${reason} Cleanup was incomplete: ${cleanupErrors.join('; ')}.`:reason)
}
}

export function Photos({table,item,uid}:{table:ListingTable,item:string,uid?:string}){
const [relation,foreignKey]=TABLES[table],[list,setList]=useState<Photo[]>([]),[loading,setLoading]=useState(true),[message,setMessage]=useState(''),[selected,setSelected]=useState(0),[staged,setStaged]=useState<File[]>([]),[uploadedKeys,setUploadedKeys]=useState<string[]>([]),[uploading,setUploading]=useState(false),[progress,setProgress]=useState(''),[replacement,setReplacement]=useState<{photo:Photo,file:File}|null>(null),[replacementUrl,setReplacementUrl]=useState('')
const product=table==='products'
async function load(){setLoading(true);const {data,error}=await db.from(relation).select('*').eq(foreignKey,item).order('sort_order');if(error){setMessage('Photos did not load. Try again.');setLoading(false);return}setList((data??[]) as Photo[]);setLoading(false)}
useEffect(()=>{let current=true;setLoading(true);setSelected(0);setStaged([]);setReplacement(null)
void db.from(relation).select('*').eq(foreignKey,item).order('sort_order').then(({data,error})=>{if(!current)return;if(error){setMessage('Photos did not load. Try again.');setLoading(false);return}setList((data??[]) as Photo[]);setLoading(false)})
return()=>{current=false}},[relation,foreignKey,item])
useEffect(()=>{if(!replacement){setReplacementUrl('');return}const url=URL.createObjectURL(replacement.file);setReplacementUrl(url);return()=>URL.revokeObjectURL(url)},[replacement])
async function uploadSelected(){if(!uid||!staged.length)return
if(list.length+staged.length>8)return setMessage('A listing can have no more than 8 images.')
if(product&&list.length+staged.length<5)return setMessage('A product must have 5–8 images before it can be saved.')
setUploading(true);setMessage('')
let sortOrder=Math.max(-1,...list.map(photo=>photo.sort_order))+1,primary=!list.some(photo=>photo.is_primary)
const completed=new Set<string>()
try{
for(let index=0;index<staged.length;index++){
const file=staged[index];setProgress(`Compressing image ${index+1} of ${staged.length}`)
const blob=await shrink(file),path=`${uid}/${item}/${crypto.randomUUID()}.${blob.type==='image/webp'?'webp':'jpg'}`
setProgress(`Uploading image ${index+1} of ${staged.length}`)
const upload=await db.storage.from('listing-images').upload(path,blob,{contentType:blob.type})
if(upload.error)throw upload.error
const {error}=await db.from(relation).insert({[foreignKey]:item,storage_path:path,sort_order:sortOrder++,is_primary:primary,file_size:blob.size})
if(error){const cleanup=await db.storage.from('listing-images').remove([path]);throw new Error(cleanup.error?`${error.message} The uploaded file could not be cleaned up.`:error.message)}
primary=false;completed.add(fileKey(file));setUploadedKeys(current=>[...current,fileKey(file)]);setStaged(current=>current.filter(selectedFile=>!completed.has(fileKey(selectedFile))))
}
setMessage('Images uploaded successfully.');await load()
}catch(error){setMessage(`Upload stopped: ${error instanceof Error?error.message:'An image could not be uploaded.'}`);await load()}
finally{setProgress('');setUploading(false)}}
async function replaceSelected(){if(!uid||!replacement)return
const {photo,file}=replacement
setUploading(true);setProgress('Compressing replacement image');setMessage('')
let path=''
try{
const blob=await shrink(file);path=`${uid}/${item}/${crypto.randomUUID()}.${blob.type==='image/webp'?'webp':'jpg'}`
setProgress('Uploading replacement image')
const upload=await db.storage.from('listing-images').upload(path,blob,{contentType:blob.type})
if(upload.error)throw upload.error
const temporary=Math.max(...list.map(existing=>existing.sort_order))+1
const insert=await db.from(relation).insert({[foreignKey]:item,storage_path:path,sort_order:temporary,is_primary:false,file_size:blob.size})
if(insert.error){const cleanup=await db.storage.from('listing-images').remove([path]);throw new Error(cleanup.error?`${insert.error.message} The uploaded file could not be cleaned up.`:insert.error.message)}
const removal=await db.from(relation).delete().eq('id',photo.id)
if(removal.error){const rollback=await db.from(relation).delete().eq('storage_path',path);const cleanup=await db.storage.from('listing-images').remove([path]);throw new Error(`${removal.error.message}${rollback.error||cleanup.error?' The previous image is still in place, but the replacement cleanup was incomplete.':''}`)}
const reorder=await db.from(relation).update({sort_order:photo.sort_order,is_primary:photo.is_primary}).eq('storage_path',path)
const oldFile=await db.storage.from('listing-images').remove([photo.storage_path])
setUploadedKeys(current=>[...current,fileKey(file)])
setReplacement(null);setMessage(reorder.error?'The image was replaced, but its original order or cover status could not be restored.':oldFile.error?'The image was replaced, but the previous stored file could not be deleted.':'Image replaced successfully.')
await load()
}catch(error){setMessage(`Replacement failed: ${error instanceof Error?error.message:'The image could not be replaced.'}`)}
finally{setProgress('');setUploading(false)}}
async function movePhoto(index:number,direction:number){const current=list[index],target=list[index+direction];if(!current||!target)return
const temporary=Math.max(...list.map(photo=>photo.sort_order))+1
const first=await db.from(relation).update({sort_order:temporary}).eq('id',current.id)
if(first.error){setMessage('Photo order did not change. Try again.');return}
const second=await db.from(relation).update({sort_order:current.sort_order}).eq('id',target.id)
if(second.error){const rollback=await db.from(relation).update({sort_order:current.sort_order}).eq('id',current.id);setMessage(rollback.error?'Photo order may be incomplete. Reload the images and try again.':'Photo order did not change. Try again.');await load();return}
const third=await db.from(relation).update({sort_order:target.sort_order}).eq('id',current.id)
if(third.error){const rollbackTarget=await db.from(relation).update({sort_order:target.sort_order}).eq('id',target.id),rollbackCurrent=await db.from(relation).update({sort_order:current.sort_order}).eq('id',current.id);setMessage(rollbackTarget.error||rollbackCurrent.error?'Photo order may be incomplete. Reload the images and try again.':'Photo order did not change. Try again.');await load();return}
setMessage('Photo order updated.');await load()}
async function removePhoto(photo:Photo){if(product&&list.length<=5){setMessage('Keep at least 5 images on a product. Replace an image if you need to change it.');return}
const {error}=await db.from(relation).delete().eq('id',photo.id)
if(error){setMessage(`Photo was not removed: ${error.message}`);return}
const stored=await db.storage.from('listing-images').remove([photo.storage_path])
setSelected(0);setMessage(stored.error?'The photo was removed from the listing, but its stored file could not be deleted.':'Photo removed.');await load()}
async function setCover(photo:Photo){const previous=list.find(existing=>existing.is_primary),cleared=await db.from(relation).update({is_primary:false}).eq(foreignKey,item)
if(cleared.error){setMessage('Cover photo did not change. Try again.');return}
const {error}=await db.from(relation).update({is_primary:true}).eq('id',photo.id)
if(error){const restore=previous?await db.from(relation).update({is_primary:true}).eq('id',previous.id):null;setMessage(restore?.error?'Cover photo could not be changed or restored. Reload and verify the cover.':'Cover photo did not change. Try again.');await load();return}
setMessage('Cover photo updated.');await load()}
function chooseReplacement(file:File|null){if(!file)return
if(!acceptedTypes.has(file.type)){setMessage(acceptedLabel);return}
if(uploadedKeys.includes(fileKey(file))){setMessage('This image has already been uploaded for this listing.');return}
const active=list[Math.max(0,Math.min(selected,list.length-1))]
if(active)setReplacement({photo:active,file})}
const active=list[selected]??list[0],activeIndex=Math.max(0,list.indexOf(active))
return <><div className="photo-gallery" aria-label="Listing photos">{loading?<p role="status">Loading photos…</p>:active?<><figure className="photo-main"><img src={pic(active.storage_path)} alt={`Listing photo ${activeIndex+1} of ${list.length}`}/></figure>{list.length>1&&<div className="photo-thumbnails" role="group" aria-label="Choose a listing photo">{list.map((photo,index)=><button key={photo.id} type="button" className={index===activeIndex?'selected':''} aria-label={`Show photo ${index+1}`} aria-pressed={index===activeIndex} onClick={()=>setSelected(index)}><img src={pic(photo.storage_path)} alt="" loading="lazy"/></button>)}</div>}{uid&&<div className="photo-controls"><button type="button" disabled={active.is_primary} onClick={()=>void setCover(active)}>{active.is_primary?'Cover photo':'Make cover'}</button>{activeIndex>0&&<button type="button" onClick={()=>void movePhoto(activeIndex,-1)}>Move earlier</button>}{activeIndex<list.length-1&&<button type="button" onClick={()=>void movePhoto(activeIndex,1)}>Move later</button>}<label className="photo-replace-control">Replace selected photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={event=>{chooseReplacement(event.target.files?.[0]??null);event.target.value=''}}/></label><button type="button" className="btn-danger" onClick={()=>void removePhoto(active)}>Remove photo</button></div>}</>:<p className="photo-empty">No photos have been added to this listing.</p>}</div>
{uid&&<><p className="photo-rules">{product?'Products must keep 5–8 images.':'Add up to 8 listing images.'} JPEG, PNG and WebP files are compressed to below 1 MB.</p><ImagePicker files={staged} onChange={setStaged} max={Math.max(0,8-list.length)} disabled={uploading||loading} blockedKeys={uploadedKeys}/>{staged.length>0&&<button type="button" className="btn btn-primary" disabled={uploading} onClick={()=>void uploadSelected()}>Upload {staged.length} selected {staged.length===1?'image':'images'}</button>}
{replacement&&<div className="photo-replacement-preview"><img src={replacementUrl} alt="Preview of replacement image"/><p>Preview replacement for photo {list.indexOf(replacement.photo)+1}.</p><button type="button" className="btn btn-primary" disabled={uploading} onClick={()=>void replaceSelected()}>Upload replacement</button><button type="button" disabled={uploading} onClick={()=>setReplacement(null)}>Cancel</button></div>}
{uploading&&<p role="status">{progress}<progress aria-label={progress}/></p>}<p role="status">{message}</p><button type="button" className="btn-secondary" disabled={loading||uploading} onClick={()=>void load()}>Reload photos</button></>}</>}
