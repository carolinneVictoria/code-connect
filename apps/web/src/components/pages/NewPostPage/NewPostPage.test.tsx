import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router'
import * as postsApi from '../../../services/api/posts'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { NewPostPage } from './NewPostPage'

vi.mock('../../../services/api/posts')

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

function renderPage() {
  return renderWithRouter(
    <Routes>
      <Route path="/publicar" element={<NewPostPage />} />
      <Route path="/posts/:id" element={<p>detalhes do post</p>} />
      <Route path="/" element={<p>feed</p>} />
    </Routes>,
    '/publicar',
  )
}

async function fill() {
  await userEvent.type(screen.getByLabelText('Nome do projeto'), 'Meu projeto')
  await userEvent.type(screen.getByLabelText('Descrição'), 'Descrição mock')
}

describe('NewPostPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('creates the post and opens its details', async () => {
    vi.mocked(postsApi.createPost).mockResolvedValue({ id: 'novo' } as never)
    renderPage()
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(postsApi.createPost).toHaveBeenCalledWith(expect.objectContaining({ title: 'Meu projeto', body: 'Descrição mock', tags: [] }))
    expect(await screen.findByText('detalhes do post')).toBeInTheDocument()
  })

  it('shows the server error and stays on the form', async () => {
    const response = { status: 400, statusText: '', data: {}, headers: {}, config: {} as never }
    vi.mocked(postsApi.createPost).mockRejectedValue(new AxiosError('x', 'ERR', undefined, undefined, response))
    renderPage()
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Verifique os campos e a imagem')
  })

  it('discarding goes back to the feed', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(await screen.findByText('feed')).toBeInTheDocument()
  })
})
