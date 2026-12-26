// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react'
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
import {MemoryRouter} from 'react-router-dom'

const {mockOrder}=vi.hoisted(()=>({mockOrder:vi.fn()}))

vi.mock('@supabase/supabase-js',()=>({
  createClient:()=>({from:()=>({select:()=>({eq:()=>({order:mockOrder})})})}),
}))

import {Buy,Doc,PolicyIndex} from './info'

afterEach(cleanup)

beforeEach(()=>{
  localStorage.clear()
  mockOrder.mockResolvedValue({data:[],error:null})
})

describe('legal policy pages',()=>{
  it('keeps the handbook policies marked as draft and preserves required privacy placeholders',()=>{
    render(<MemoryRouter><Doc id="privacy"/></MemoryRouter>)

    expect(screen.getByRole('heading',{name:'Privacy Policy'})).toBeTruthy()
    expect(screen.getByText(/Draft 1\.0, 24 December 2026.*not yet in effect/)).toBeTruthy()
    expect(screen.getByText(/Data controller: \[legal operator name and business address\]/)).toBeTruthy()
    expect(screen.getByRole('link',{name:'Policies and guides'}).getAttribute('href')).toBe('/policies')
  })

  it('groups all policies in a browsable directory',()=>{
    render(<MemoryRouter><PolicyIndex/></MemoryRouter>)

    expect(screen.getByRole('heading',{name:'Marketplace and transactions'})).toBeTruthy()
    expect(screen.getAllByRole('link',{name:/Read guide/})).toHaveLength(13)
  })
})

describe('product purchase',()=>{
  it('does not add a quantity that exceeds remaining stock',async()=>{
    localStorage.setItem('cart',JSON.stringify([{id:'product-1',qty:1}]))
    render(<MemoryRouter><Buy item={{id:'product-1',stock_on_hand:2}}/></MemoryRouter>)

    fireEvent.change(screen.getByLabelText('Quantity'),{target:{value:'2'}})
    fireEvent.click(screen.getByRole('button',{name:'Add to cart'}))

    expect(await screen.findByText(/Only 1 more available/)).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('cart')??'[]')[0].qty).toBe(1)
  })

  it('shows an animated confirmation after a successful cart update',async()=>{
    render(<MemoryRouter><Buy item={{id:'product-2',stock_on_hand:2}}/></MemoryRouter>)

    fireEvent.click(screen.getByRole('button',{name:'Add to cart'}))

    const status=await screen.findByRole('status')
    expect(status.classList.contains('is-success')).toBe(true)
    expect(status.querySelector('.feedback-check')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('cart')??'[]')[0].id).toBe('product-2')
  })
})
