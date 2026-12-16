import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as authApi from '../../../services/api/auth'
import * as postsApi from '../../../services/api/posts'
import { tokenStorage, type CommentThread } from '../../../services/api'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { CommentSection } from './CommentSection'

vi.mock('../../../services/api/auth')
vi.mock('../../../services/api/posts')

const author = (username: string) => ({ id: username, username, name: username })
const thread: CommentThread = {
  id: 'c1',
  postId: 'p1',
  parentId: null,
  body: 'Achei muito bom seu código!',
  createdAt: '2026-01-01T00:00:00.000Z',
  author: author('marcia'),
  replies: [
    { id: 'c2', postId: 'p1', parentId: 'c1', body: 'Obrigado!', createdAt: '2026-01-02T00:00:00.000Z', author: author('julio') },
  ],
}
const me = { id: 'u1', name: 'Maria Silva', username: 'maria.silva', email: 'maria@example.com', createdAt: '2026-01-01T00:00:00.000Z' }

async function login() {
  tokenStorage.set({ accessToken: 'token-mock', expiresIn: 900 }, false)
  vi.mocked(authApi.getMe).mockResolvedValue(me)
}

describe('CommentSection', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    vi.mocked(postsApi.listComments).mockResolvedValue([thread])
  })

  it('visitors can read comments but not write or reply', async () => {
    renderWithRouter(<CommentSection postId="p1" />)
    expect(await screen.findByText('Achei muito bom seu código!')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /responder a/i })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entre' })).toHaveAttribute('href', '/login')
  })

  it('shows and hides replies', async () => {
    renderWithRouter(<CommentSection postId="p1" />)
    await screen.findByText('Achei muito bom seu código!')
    expect(screen.queryByText('Obrigado!')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver respostas (1)' }))
    expect(screen.getByText('Obrigado!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ocultar respostas' }))
    expect(screen.queryByText('Obrigado!')).not.toBeInTheDocument()
  })

  it('logged users comment and reply', async () => {
    await login()
    vi.mocked(postsApi.createComment).mockResolvedValue({ ...thread, id: 'c3' })
    const onCommentCreated = vi.fn()
    renderWithRouter(<CommentSection postId="p1" onCommentCreated={onCommentCreated} />)

    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva um comentário' }), 'Muito bom!')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(postsApi.createComment).toHaveBeenCalledWith('p1', 'Muito bom!', undefined)
    expect(onCommentCreated).toHaveBeenCalledOnce()

    await userEvent.click(screen.getByRole('button', { name: 'Responder a @marcia' }))
    const reply = screen.getByRole('textbox', { name: 'Escreva uma resposta' })
    expect(reply).toHaveValue('')
    await userEvent.type(reply, 'Concordo!')
    await userEvent.click(within(reply.closest('form')!).getByRole('button', { name: 'Responder' }))
    expect(postsApi.createComment).toHaveBeenLastCalledWith('p1', 'Concordo!', 'c1')
  })

  it('replying to a reply mentions its author and targets the root comment', async () => {
    await login()
    vi.mocked(postsApi.createComment).mockResolvedValue({ ...thread, id: 'c3' })
    renderWithRouter(<CommentSection postId="p1" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Ver respostas (1)' }))
    await userEvent.click(screen.getByRole('button', { name: 'Responder a @julio' }))
    expect(screen.getByRole('textbox', { name: 'Escreva uma resposta' })).toHaveValue('@julio ')
  })
})
