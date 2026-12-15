import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  it('submits typed values', async () => {
    const onSubmit = vi.fn()
    renderWithRouter(<LoginForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Email'), 'maria@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'SUA_SENHA_AQUI')
    await userEvent.click(screen.getByLabelText('Lembrar-me'))
    await userEvent.click(screen.getByRole('button', { name: /login/i }))
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'maria@example.com',
      password: 'SUA_SENHA_AQUI',
      remember: true,
    })
  })

  it('shows the error message', () => {
    renderWithRouter(<LoginForm onSubmit={vi.fn()} error="Email ou senha inválidos." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Email ou senha inválidos.')
  })

  it('disables the button while submitting', async () => {
    let finish!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    renderWithRouter(<LoginForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Email'), 'maria@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'SUA_SENHA_AQUI')
    await userEvent.click(screen.getByRole('button', { name: /login/i }))
    expect(screen.getByRole('button', { name: /login/i })).toBeDisabled()
    finish()
    await waitFor(() => expect(screen.getByRole('button', { name: /login/i })).toBeEnabled())
  })
})
