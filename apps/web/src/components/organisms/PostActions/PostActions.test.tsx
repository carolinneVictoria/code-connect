import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as authApi from '../../../services/api/auth'
import * as postsApi from '../../../services/api/posts'
import { tokenStorage } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostActions } from './PostActions'

vi.mock('../../../services/api/auth')
vi.mock('../../../services/api/posts')

const post = { id: 'p1', title: 'Post mock', likesCount: 12, likedByMe: false, commentsCount: 3 }
const me = { id: 'u1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

describe('PostActions', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('sends visitors to the login page instead of liking', () => {
    renderWithRouter(<PostActions post={post} />)
    expect(screen.getByRole('link', { name: 'Entre para curtir: 12' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: /curtir/i })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Comentários: 3' })).toBeInTheDocument()
  })

  it('lets a logged user like and unlike optimistically', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    vi.mocked(postsApi.likePost).mockResolvedValue()
    vi.mocked(postsApi.unlikePost).mockResolvedValue()
    renderWithRouter(<PostActions post={post} />)

    const button = await screen.findByRole('button', { name: 'Curtir: 12' })
    await userEvent.click(button)
    expect(await screen.findByRole('button', { name: 'Curtir: 13' })).toHaveAttribute('aria-pressed', 'true')
    expect(postsApi.likePost).toHaveBeenCalledWith('p1')

    await userEvent.click(screen.getByRole('button', { name: 'Curtir: 13' }))
    expect(await screen.findByRole('button', { name: 'Curtir: 12' })).toHaveAttribute('aria-pressed', 'false')
    expect(postsApi.unlikePost).toHaveBeenCalledWith('p1')
  })

  it('rolls back the like when the request fails', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    vi.mocked(authApi.getMe).mockResolvedValue(me)
    vi.mocked(postsApi.likePost).mockRejectedValue(new Error('falha'))
    renderWithRouter(<PostActions post={post} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Curtir: 12' }))
    expect(await screen.findByRole('button', { name: 'Curtir: 12' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível atualizar a curtida')
  })
})
