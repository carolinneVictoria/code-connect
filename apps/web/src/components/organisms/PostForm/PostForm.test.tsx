import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostForm } from './PostForm'

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

describe('PostForm', () => {
  it('submits the typed data, tags and image', async () => {
    const onSubmit = vi.fn()
    renderWithRouter(<PostForm onSubmit={onSubmit} onDiscard={() => {}} />)

    await userEvent.type(screen.getByLabelText('Nome do projeto'), 'React zero to hero')
    await userEvent.type(screen.getByLabelText('Descrição'), 'Um guia completo.')
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'React{Enter}')
    const png = new File(['x'], 'projeto.png', { type: 'image/png' })
    await userEvent.upload(screen.getByLabelText(/carregar imagem/i), png)
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'React zero to hero',
      body: 'Um guia completo.',
      code: undefined,
      tags: ['react'],
      thumbnail: png,
    })
  })

  it('does not submit without the required fields', async () => {
    const onSubmit = vi.fn()
    renderWithRouter(<PostForm onSubmit={onSubmit} onDiscard={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('discards and shows the error from the server', async () => {
    const onDiscard = vi.fn()
    renderWithRouter(<PostForm onSubmit={() => {}} onDiscard={onDiscard} error="Falhou" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(onDiscard).toHaveBeenCalledOnce()
  })
})
