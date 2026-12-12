import { render, screen } from '@testing-library/react'
import { AuthLayout } from './AuthLayout'

describe('AuthLayout', () => {
  it('renders banner, title, subtitle, children and footer', () => {
    render(
      <AuthLayout banner={<div>banner</div>} title="Login" subtitle="Boas-vindas!" footer={<div>rodapé</div>}>
        <div>conteúdo</div>
      </AuthLayout>,
    )
    expect(screen.getByText('banner')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Boas-vindas!' })).toBeInTheDocument()
    expect(screen.getByText('conteúdo')).toBeInTheDocument()
    expect(screen.getByText('rodapé')).toBeInTheDocument()
  })
})
