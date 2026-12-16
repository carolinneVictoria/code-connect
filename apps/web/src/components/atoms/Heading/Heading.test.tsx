import { render, screen } from '@testing-library/react'
import { Heading } from './Heading'

describe('Heading', () => {
  it('renders h1 by default', () => {
    render(<Heading>Login</Heading>)
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
  })

  it('renders h2 when level is 2', () => {
    render(<Heading level={2}>Boas-vindas</Heading>)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
  })

  it('supports the medium section size', () => {
    render(<Heading size="md">Novo projeto</Heading>)
    expect(screen.getByRole('heading', { level: 1, name: 'Novo projeto' })).toHaveClass('text-2xl')
  })
})
