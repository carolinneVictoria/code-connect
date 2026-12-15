import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithRouter } from '../../../test/renderWithRouter'
import * as authApi from '../../../services/api/auth'
import { tokenStorage } from '../../../services/api'
import { ProtectedRoute } from '../../templates/ProtectedRoute'
import { HomePage } from './HomePage'

vi.mock('../../../services/api/auth')

const me = { id: '1', name: 'Maria Silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

function renderHome() {
  return renderWithRouter(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
      </Route>
      <Route path="/login" element={<p>login</p>} />
    </Routes>,
  )
}

describe('HomePage + ProtectedRoute', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('redirects to /login without a session', async () => {
    renderHome()
    expect(await screen.findByText('login')).toBeInTheDocument()
  })

  it('restores the session and logs out', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, true)
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    renderHome()
    expect(await screen.findByRole('heading', { name: 'Olá, Maria Silva!' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByText('login')).toBeInTheDocument()
    expect(tokenStorage.get()).toBeNull()
  })
})
