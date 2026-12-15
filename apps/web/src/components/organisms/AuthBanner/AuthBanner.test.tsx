import { render, screen } from '@testing-library/react'
import { AuthBanner } from './AuthBanner'

describe('AuthBanner', () => {
  it('renders banner image and logo', () => {
    render(<AuthBanner src="/loginPageBanner.png" alt="Pessoa programando" />)
    expect(screen.getByAltText('Pessoa programando')).toHaveAttribute('src', '/loginPageBanner.png')
    expect(screen.getByAltText('Code Connect')).toBeInTheDocument()
  })
})
