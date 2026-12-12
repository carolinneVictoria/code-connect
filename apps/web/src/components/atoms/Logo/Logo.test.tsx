import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('renders the brand image', () => {
    render(<Logo />)
    expect(screen.getByAltText('Code Connect')).toHaveAttribute('src', '/logo.png')
  })
})
