import { render, screen } from '@testing-library/react'
import { SignUpPage } from './SignUpPage'

describe('SignUpPage', () => {
  it('renders placeholder', () => {
    render(<SignUpPage />)
    expect(screen.getByText(/Cadastro/)).toBeInTheDocument()
  })
})
