import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('accepts typing and native attributes', async () => {
    render(<Textarea aria-label="Descrição" maxLength={10} />)
    const field = screen.getByRole('textbox', { name: 'Descrição' })
    await userEvent.type(field, '12345678901234')
    expect(field).toHaveValue('1234567890')
  })
})
