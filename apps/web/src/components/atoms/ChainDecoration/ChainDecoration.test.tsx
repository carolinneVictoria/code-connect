import { render } from '@testing-library/react'
import { ChainDecoration } from './ChainDecoration'

describe('ChainDecoration', () => {
  it('renders both halves of the chosen variant, hidden from assistive tech', () => {
    const { container } = render(<ChainDecoration variant="a" />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    const srcs = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'))
    expect(srcs).toEqual(['/decorations/chain-a-lower.svg', '/decorations/chain-a-upper.svg'])
  })
})
