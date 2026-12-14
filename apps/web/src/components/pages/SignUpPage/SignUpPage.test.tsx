import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { SignUpPage } from './SignUpPage'

describe('SignUpPage', () => {
  it('renders heading, form and login link', () => {
    renderWithRouter(<SignUpPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cadastrar/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Faça seu login!/ })).toHaveAttribute('href', '/login')
  })
})
