import { render, screen } from '@testing-library/react'
import { CodeBlock } from './CodeBlock'

describe('CodeBlock', () => {
  it('renders the code preserving line breaks, in a focusable region', () => {
    render(<CodeBlock code={'const a = 1\nconst b = 2'} />)
    const block = screen.getByLabelText('Código')
    expect(block).toHaveAttribute('tabindex', '0')
    expect(block.textContent).toBe('const a = 1\nconst b = 2')
  })
})
