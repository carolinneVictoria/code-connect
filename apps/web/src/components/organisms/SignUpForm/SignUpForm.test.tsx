import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignUpForm } from './SignUpForm'

describe('SignUpForm', () => {
  it('submits typed values', async () => {
    const onSubmit = vi.fn()
    render(<SignUpForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Nome'), 'Fulano de Tal')
    await userEvent.type(screen.getByLabelText('Email'), 'fulano@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-mock')
    await userEvent.click(screen.getByLabelText('Lembrar-me'))
    await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Fulano de Tal',
      email: 'fulano@exemplo.com',
      password: 'senha-mock',
      remember: true,
    })
  })
})
