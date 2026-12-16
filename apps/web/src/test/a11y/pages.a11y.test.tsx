import { FeedPage } from '../../components/pages/FeedPage'
import { LoginPage } from '../../components/pages/LoginPage'
import { NewPostPage } from '../../components/pages/NewPostPage'
import { NotFoundPage } from '../../components/pages/NotFoundPage'
import { PostDetailPage } from '../../components/pages/PostDetailPage'
import { SignUpPage } from '../../components/pages/SignUpPage'
import { AppLayout } from '../../components/templates/AppLayout'
import { Route, Routes } from 'react-router'
import * as postsApi from '../../services/api/posts'
import { renderWithRouter } from '../renderWithRouter'
import { axe } from '../axe'

describe('a11y (WCAG 2.x AA) — páginas', () => {
  it('LoginPage não tem violações', async () => {
    const { container } = renderWithRouter(<LoginPage />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('SignUpPage não tem violações', async () => {
    const { container } = renderWithRouter(<SignUpPage />)
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('páginas com o layout do app', () => {
    const post = {
      id: 'p1',
      title: 'React do zero ao herói',
      body: 'Um passo a passo de componentes e hooks.',
      tags: ['react', 'front-end'],
      thumbnailUrl: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      author: { id: 'u1', username: 'julio', name: 'Júlio Andrade' },
      likesCount: 12,
      commentsCount: 1,
      likedByMe: false,
      code: 'const a = 1',
    }

    beforeEach(() => {
      vi.spyOn(postsApi, 'listPosts').mockResolvedValue({ data: [post], meta: { page: 1, limit: 12, total: 1 } })
      vi.spyOn(postsApi, 'listTags').mockResolvedValue([{ name: 'react', count: 1 }])
      vi.spyOn(postsApi, 'getPost').mockResolvedValue(post)
      vi.spyOn(postsApi, 'listComments').mockResolvedValue([
        {
          id: 'c1',
          postId: 'p1',
          parentId: null,
          body: 'Achei muito bom seu código!',
          createdAt: '2026-01-01T00:00:00.000Z',
          author: { id: 'u2', username: 'marcia', name: 'Márcia' },
          replies: [],
        },
      ])
    })

    afterEach(() => vi.restoreAllMocks())

    function renderApp(route: string) {
      return renderWithRouter(
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<FeedPage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="/publicar" element={<NewPostPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>,
        route,
      )
    }

    it('Feed não tem violações', async () => {
      const { container, findByRole } = renderApp('/')
      await findByRole('heading', { level: 2, name: post.title })
      expect(await axe(container)).toHaveNoViolations()
    })

    it('Detalhes do post não têm violações', async () => {
      const { container, findByText } = renderApp('/posts/p1')
      await findByText('Achei muito bom seu código!')
      expect(await axe(container)).toHaveNoViolations()
    })

    it('Publicar não tem violações', async () => {
      const { container } = renderApp('/publicar')
      expect(await axe(container)).toHaveNoViolations()
    })

    it('Página não encontrada não tem violações', async () => {
      const { container } = renderApp('/perfil')
      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
