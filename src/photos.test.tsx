// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react'
import {afterEach,describe,expect,it,vi} from 'vitest'
import {useState} from 'react'

vi.mock('@supabase/supabase-js',()=>({createClient:()=>({from:vi.fn(),storage:{from:vi.fn()},auth:{}})}))

import {ImagePicker,uploadPhotos} from './photos'

afterEach(cleanup)

function PickerHarness(){const [files,setFiles]=useState<File[]>([]);return <ImagePicker files={files} onChange={setFiles} min={5} max={8}/>}

describe('product image selection',()=>{
  it('previews, reorders and removes staged images',()=>{
    Object.defineProperty(URL,'createObjectURL',{configurable:true,value:vi.fn(()=> 'blob:preview')})
    Object.defineProperty(URL,'revokeObjectURL',{configurable:true,value:vi.fn()})
    render(<PickerHarness/>)
    const first=new File(['one'],'one.png',{type:'image/png'}),second=new File(['two'],'two.jpg',{type:'image/jpeg'})
    fireEvent.change(screen.getByLabelText('Choose images'),{target:{files:[first,second]}})

    expect(screen.getAllByRole('img')).toHaveLength(2)
    expect(screen.getByText('2 of at least 5 images selected.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button',{name:'Move image 2 earlier'}))
    expect(screen.getByRole('img',{name:'Selected image 1: two.jpg'})).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button',{name:'Remove'})[0])
    expect(screen.queryByText('two.jpg')).toBeNull()
    expect(screen.getByText('1 of at least 5 images selected.')).toBeTruthy()
  })

  it('rejects a product upload with fewer than five images before making database calls',async()=>{
    await expect(uploadPhotos({table:'products',item:'product-1',uid:'user-1',files:Array.from({length:4},(_,i)=>new File([String(i)],`${i}.png`,{type:'image/png'}))})).rejects.toThrow('A product needs 5–8 images.')
  })
})
