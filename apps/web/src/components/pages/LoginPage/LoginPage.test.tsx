import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('renders heading, form and signup link', () => {
    renderWithRouter(<LoginPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email ou usuário')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Crie seu cadastro!/ })).toHaveAttribute('href', '/cadastro')
  })
})
