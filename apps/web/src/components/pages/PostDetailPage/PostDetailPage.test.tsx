import { screen } from '@testing-library/react'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router'
import * as postsApi from '../../../services/api/posts'
import type { PostDetail } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostDetailPage } from './PostDetailPage'

vi.mock('../../../services/api/posts')

const post: PostDetail = {
  id: 'p1',
  title: 'React do zero ao herói',
  body: 'Corpo mock',
  tags: ['react'],
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', username: 'julio', name: 'Júlio' },
  likesCount: 2,
  commentsCount: 0,
  likedByMe: false,
  code: 'const a = 1',
}

function renderPage(id = 'p1') {
  return renderWithRouter(
    <Routes>
      <Route path="/posts/:id" element={<PostDetailPage />} />
    </Routes>,
    `/posts/${id}`,
  )
}

describe('PostDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    vi.mocked(postsApi.listComments).mockResolvedValue([])
  })

  it('shows the post, its code and the comments section', async () => {
    vi.mocked(postsApi.getPost).mockResolvedValue(post)
    renderPage()
    expect(await screen.findByRole('heading', { level: 1, name: post.title })).toBeInTheDocument()
    expect(screen.getByLabelText('Código')).toHaveTextContent('const a = 1')
    expect(await screen.findByText('Ainda não há comentários.')).toBeInTheDocument()
  })

  it('omits the code section when the post has no code', async () => {
    vi.mocked(postsApi.getPost).mockResolvedValue({ ...post, code: null })
    renderPage()
    await screen.findByRole('heading', { level: 1, name: post.title })
    expect(screen.queryByText('Código:')).not.toBeInTheDocument()
  })

  it('shows a not-found message for unknown posts', async () => {
    const response = { status: 404, statusText: '', data: {}, headers: {}, config: {} as never }
    vi.mocked(postsApi.getPost).mockRejectedValue(new AxiosError('x', 'ERR', undefined, undefined, response))
    renderPage('nao-existe')
    expect(await screen.findByRole('heading', { name: 'Post não encontrado' })).toBeInTheDocument()
  })
})
