import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as authApi from '../../../services/api/auth'
import * as postsApi from '../../../services/api/posts'
import { tokenStorage, type PostSummary } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { FeedPage } from './FeedPage'

vi.mock('../../../services/api/auth')
vi.mock('../../../services/api/posts')

const post = (n: number, extra: Partial<PostSummary> = {}): PostSummary => ({
  id: `p${n}`,
  title: `Post ${n}`,
  body: 'Corpo mock',
  tags: ['react'],
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', username: 'julio', name: 'Júlio' },
  likesCount: 1,
  commentsCount: 0,
  likedByMe: false,
  ...extra,
})

const page = (data: PostSummary[], total = data.length) => ({ data, meta: { page: 1, limit: 12, total } })
const lastCall = () => vi.mocked(postsApi.listPosts).mock.calls.at(-1)![0]

describe('FeedPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    vi.mocked(postsApi.listPosts).mockResolvedValue(page([post(1), post(2, { thumbnailUrl: '/uploads/posts/x.png' })]))
    vi.mocked(postsApi.listTags).mockResolvedValue([{ name: 'react', count: 2 }, { name: 'css', count: 1 }])
  })

  it('shows the feed to visitors, with a placeholder for posts without thumbnail', async () => {
    renderWithRouter(<FeedPage />)
    expect(await screen.findByRole('heading', { level: 2, name: 'Post 1' })).toBeInTheDocument()
    expect(screen.getAllByTestId('thumbnail-placeholder')).toHaveLength(1)
    expect(lastCall()).toMatchObject({ q: '', tags: [], sort: 'recent', page: 1 })
  })

  it('sends the search to the backend after a debounce', async () => {
    renderWithRouter(<FeedPage />)
    await screen.findByText('Post 1')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'hooks')
    await waitFor(() => expect(lastCall()).toMatchObject({ q: 'hooks' }), { timeout: 2000 })
  })

  it('filters by suggested tag, clears everything and switches to Populares', async () => {
    renderWithRouter(<FeedPage />)
    await screen.findByText('Post 1')
    await userEvent.click(await screen.findByRole('button', { name: 'css' }))
    await waitFor(() => expect(lastCall()).toMatchObject({ tags: ['css'] }))

    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    await waitFor(() => expect(lastCall()).toMatchObject({ sort: 'popular', tags: ['css'] }))

    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    await waitFor(() => expect(lastCall()).toMatchObject({ tags: [], q: '' }))
  })

  it('loads more pages', async () => {
    vi.mocked(postsApi.listPosts).mockResolvedValueOnce(page([post(1)], 2)).mockResolvedValueOnce(page([post(2)], 2))
    renderWithRouter(<FeedPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }))
    expect(await screen.findByText('Post 2')).toBeInTheDocument()
    expect(screen.getByText('Post 1')).toBeInTheDocument()
    expect(lastCall()).toMatchObject({ page: 2 })
  })

  it('refetches with the session so likedByMe is right after login', async () => {
    tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
    vi.mocked(authApi.getMe).mockResolvedValue({ id: 'u1', name: 'Maria', username: 'maria', email: 'm@example.com', createdAt: '2026-01-01T00:00:00.000Z' })
    renderWithRouter(<FeedPage />)
    expect(await screen.findAllByRole('button', { name: 'Curtir: 1' })).toHaveLength(2)
    expect(screen.queryByRole('link', { name: /entre para curtir/i })).not.toBeInTheDocument()
  })
})
