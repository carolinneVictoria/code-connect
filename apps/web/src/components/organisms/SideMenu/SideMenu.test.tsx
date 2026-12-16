import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import * as authApi from '../../../services/api/auth'
import { tokenStorage } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { SideMenu } from './SideMenu'

vi.mock('../../../services/api/auth')

const me = { id: '1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

const ui = (
  <>
    <SideMenu />
    <Routes>
      <Route path="*" element={null} />
    </Routes>
  </>
)

describe('SideMenu', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('shows "Login" for visitors', () => {
    renderWithRouter(ui)
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })

  it('shows "Sair" for logged users and logs out on click', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, true)
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    renderWithRouter(ui)

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }))
    expect(tokenStorage.get()).toBeNull()
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument()
  })

  it('links to the main areas and marks Feed as current on the home route', () => {
    renderWithRouter(ui, '/posts/abc')
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('link', { name: 'Publicar' })[0]).toHaveAttribute('href', '/publicar')
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '/perfil')
  })
})
