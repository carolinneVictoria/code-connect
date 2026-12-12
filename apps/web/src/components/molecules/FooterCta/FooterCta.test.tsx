import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { FooterCta } from './FooterCta'

describe('FooterCta', () => {
  it('renders text and link to target', () => {
    renderWithRouter(<FooterCta text="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" />)
    expect(screen.getByText('Ainda não tem conta?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute('href', '/cadastro')
  })
})
