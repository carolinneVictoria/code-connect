import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { PostSummary } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostGrid } from './PostGrid'

const make = (n: number): PostSummary => ({
  id: `p${n}`,
  title: `Post ${n}`,
  body: 'Corpo mock',
  tags: [],
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', username: 'julio', name: 'Júlio' },
  likesCount: 0,
  commentsCount: 0,
  likedByMe: false,
})

describe('PostGrid', () => {
  it('renders the posts and a load more button when there are more pages', async () => {
    const onLoadMore = vi.fn()
    renderWithRouter(<PostGrid posts={[make(1), make(2)]} loading={false} error={false} hasMore onLoadMore={onLoadMore} />)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it('shows loading, empty and error states', () => {
    const { rerender } = renderWithRouter(<PostGrid posts={[]} loading error={false} hasMore={false} onLoadMore={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('Carregando posts')
    rerender(<PostGrid posts={[]} loading={false} error={false} hasMore={false} onLoadMore={() => {}} />)
    expect(screen.getByText('Nenhum post encontrado.')).toBeInTheDocument()
    rerender(<PostGrid posts={[]} loading={false} error hasMore={false} onLoadMore={() => {}} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar')
  })
})
