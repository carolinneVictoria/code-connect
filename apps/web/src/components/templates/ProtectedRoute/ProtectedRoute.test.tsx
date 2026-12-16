import { screen } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { tokenStorage } from '../../../services/api'
import * as authApi from '../../../services/api/auth'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { ProtectedRoute } from './ProtectedRoute'

vi.mock('../../../services/api/auth')

const me = { id: '1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

function Login() {
  const { state } = useLocation()
  return <p>login (volta para {state?.from})</p>
}

function renderRoute() {
  return renderWithRouter(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/publicar" element={<p>formulário</p>} />
      </Route>
      <Route path="/login" element={<Login />} />
    </Routes>,
    '/publicar',
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('redirects visitors to /login remembering where they were going', async () => {
    renderRoute()
    expect(await screen.findByText('login (volta para /publicar)')).toBeInTheDocument()
  })

  it('renders the protected route for a restored session', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, true)
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    renderRoute()
    expect(await screen.findByText('formulário')).toBeInTheDocument()
  })
})
