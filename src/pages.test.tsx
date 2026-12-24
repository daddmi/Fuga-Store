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

import {Search} from './pages'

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
