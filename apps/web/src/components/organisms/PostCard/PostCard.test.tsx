import { screen, within } from '@testing-library/react'
import type { PostSummary } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostCard } from './PostCard'

const post: PostSummary = {
  id: 'p1',
  title: 'React do zero ao herói',
  body: 'Um passo a passo de componentes e hooks.',
  tags: ['react', 'front-end'],
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', username: 'julio', name: 'Júlio Andrade' },
  likesCount: 12,
  commentsCount: 3,
  likedByMe: false,
}

describe('PostCard', () => {
  it('feed: title links to the post, shows tags, author and the placeholder without thumbnail', () => {
    renderWithRouter(<PostCard post={post} />)
    expect(screen.getByRole('heading', { level: 2, name: post.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: post.title })).toHaveAttribute('href', '/posts/p1')
    expect(within(screen.getByRole('list', { name: 'Tags' })).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('@julio')).toBeInTheDocument()
    expect(screen.getByTestId('thumbnail-placeholder')).toBeInTheDocument()
  })

  it('detail: renders the title as the page heading, without a link', () => {
    renderWithRouter(<PostCard post={{ ...post, code: null }} variant="detail" />)
    expect(screen.getByRole('heading', { level: 1, name: post.title })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: post.title })).not.toBeInTheDocument()
  })
})
