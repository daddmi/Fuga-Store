// @vitest-environment jsdom
// Runtime validation coverage for the demo catalog gallery.
import {cleanup,fireEvent,render,screen} from '@testing-library/react'
import {afterEach,describe,expect,it} from 'vitest'
import {MemoryRouter} from 'react-router-dom'
import {DEMO_ITEMS,DemoDetail} from './demoCatalog'

afterEach(cleanup)

describe('demo listing galleries',()=>{
  it.each(DEMO_ITEMS)('$title offers five selectable sample images without transaction actions',item=>{
    render(<MemoryRouter><DemoDetail item={item}/></MemoryRouter>)

    const thumbnails=screen.getAllByRole('button',{name:/^Show /})
    expect(thumbnails).toHaveLength(5)
    fireEvent.click(thumbnails[4])
    expect(thumbnails[4].getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('DEMO LISTING')).toBeTruthy()
    expect(screen.getByRole('link',{name:'Browse live listings'})).toBeTruthy()
    expect(screen.queryByRole('button',{name:/order|request|inspection/i})).toBeNull()
  })
})
