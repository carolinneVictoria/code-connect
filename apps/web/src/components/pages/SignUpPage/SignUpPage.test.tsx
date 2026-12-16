import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '../../../test/renderWithRouter'
import * as authApi from '../../../services/api/auth'
import { SignUpPage } from './SignUpPage'

vi.mock('../../../services/api/auth')

const me = { id: '1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

function renderPage() {
  return renderWithRouter(
    <Routes>
      <Route path="/cadastro" element={<SignUpPage />} />
      <Route path="/" element={<p>home</p>} />
    </Routes>,
    '/cadastro',
  )
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Nome'), 'Maria Silva')
  await userEvent.type(screen.getByLabelText('Email'), 'maria@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'SUA_SENHA_AQUI')
  await userEvent.click(screen.getByRole('button', { name: /cadastrar/i }))
}

describe('SignUpPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('renders heading, form and login link', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cadastrar/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Faça seu login!/ })).toHaveAttribute('href', '/login')
  })

  it('registers, signs in and navigates home', async () => {
    vi.mocked(authApi.signUp).mockResolvedValue(me)
    vi.mocked(authApi.signIn).mockResolvedValue({ accessToken: 'token-mock', expiresIn: 900 })
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    renderPage()
    await fillAndSubmit()
    expect(await screen.findByText('home')).toBeInTheDocument()
    expect(authApi.signUp).toHaveBeenCalledWith({
      name: 'Maria Silva', email: 'maria@example.com', password: 'SUA_SENHA_AQUI',
    })
  })

  it('shows an alert when the email is already registered', async () => {
    vi.mocked(authApi.signUp).mockRejectedValue(
      new AxiosError('fail', 'ERR', undefined, undefined, {
        status: 409, statusText: '', data: {}, headers: {}, config: {} as never,
      }),
    )
    renderPage()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Este email já está cadastrado.')
    expect(authApi.signIn).not.toHaveBeenCalled()
  })
})
