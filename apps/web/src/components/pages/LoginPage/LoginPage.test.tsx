import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '../../../test/renderWithRouter'
import * as authApi from '../../../services/api/auth'
import { LoginPage } from './LoginPage'

vi.mock('../../../services/api/auth')

const me = { id: '1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

function renderPage() {
  return renderWithRouter(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>home</p>} />
    </Routes>,
    '/login',
  )
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'maria@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'SUA_SENHA_AQUI')
  await userEvent.click(screen.getByRole('button', { name: /login/i }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('renders heading, form and signup link', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Crie seu cadastro!/ })).toHaveAttribute('href', '/cadastro')
  })

  it('signs in and navigates home', async () => {
    vi.mocked(authApi.signIn).mockResolvedValue({ accessToken: 'token-mock', expiresIn: 900 })
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    renderPage()
    await fillAndSubmit()
    expect(await screen.findByText('home')).toBeInTheDocument()
    expect(authApi.signIn).toHaveBeenCalledWith({ email: 'maria@example.com', password: 'SUA_SENHA_AQUI' })
  })

  it('shows an alert on invalid credentials', async () => {
    vi.mocked(authApi.signIn).mockRejectedValue(
      new AxiosError('fail', 'ERR', undefined, undefined, {
        status: 401, statusText: '', data: {}, headers: {}, config: {} as never,
      }),
    )
    renderPage()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha inválidos.')
  })
})
