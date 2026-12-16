import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CommentForm } from './CommentForm'

describe('CommentForm', () => {
  it('submits the trimmed text and clears the field', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CommentForm onSubmit={onSubmit} />)
    const field = screen.getByRole('textbox', { name: 'Escreva um comentário' })
    expect(screen.getByRole('button', { name: 'Comentar' })).toBeDisabled()
    await userEvent.type(field, '  Muito bom!  ')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(onSubmit).toHaveBeenCalledWith('Muito bom!')
    expect(field).toHaveValue('')
  })

  it('keeps the text when submitting fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('x'))
    render(<CommentForm onSubmit={onSubmit} error="Falhou" />)
    await userEvent.type(screen.getByRole('textbox'), 'oi')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(screen.getByRole('textbox')).toHaveValue('oi')
    expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  })
})
