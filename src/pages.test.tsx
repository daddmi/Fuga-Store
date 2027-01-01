// @vitest-environment jsdom
import {cleanup,render,screen} from '@testing-library/react'
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
import {MemoryRouter} from 'react-router-dom'

const {mockLimit}=vi.hoisted(()=>({mockLimit:vi.fn()}))

vi.mock('@supabase/supabase-js',()=>({
  createClient:()=>({
    from:()=>({
      select:()=>({
        eq:()=>({
          ilike:()=>({limit:mockLimit}),
        }),
      }),
    }),
  }),
}))

import {ListingCard,Search} from './pages'

afterEach(cleanup)

describe('marketplace search',()=>{
  beforeEach(()=>{
    mockLimit.mockResolvedValue({data:[],error:null})
  })

  it('shows only the live-search empty state when there are no matches',async()=>{
    render(<MemoryRouter initialEntries={['/search?q=no-match']}><Search/></MemoryRouter>)

    expect(await screen.findByText('No results for “no-match”.')).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })
})

describe('marketplace listing card',()=>{
  it('shows database-backed price, seller and stock without claiming verification',()=>{
    render(<MemoryRouter><ul><ListingCard kind="product" item={{id:'p-1',title:'Scientific calculator',price_kobo:250000,stock_on_hand:3}} seller="FUGA Campus Store"/></ul></MemoryRouter>)

    expect(screen.getByRole('link').getAttribute('href')).toBe('/product/p-1')
    expect(screen.getByText('Scientific calculator')).toBeTruthy()
    expect(screen.getByText('By FUGA Campus Store')).toBeTruthy()
    expect(screen.getByText('3 in stock')).toBeTruthy()
    expect(screen.queryByText(/verified/i)).toBeNull()
  })

  it('uses honest fallbacks when listing information is missing',()=>{
    render(<MemoryRouter><ul><ListingCard kind="product" item={{id:'p-2',title:'Notebook',price_kobo:12000,stock_on_hand:0}}/></ul></MemoryRouter>)

    expect(screen.getByText('No photo available')).toBeTruthy()
    expect(screen.getByText('Seller details unavailable')).toBeTruthy()
    expect(screen.getByText('Out of stock')).toBeTruthy()
  })
})
