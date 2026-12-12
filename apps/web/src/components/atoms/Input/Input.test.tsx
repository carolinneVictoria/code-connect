import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input'

describe('Input', () => {
  it('forwards native props and accepts typing', async () => {
    render(<Input placeholder="usuario123" type="text" />)
    const input = screen.getByPlaceholderText('usuario123')
    await userEvent.type(input, 'abc')
    expect(input).toHaveValue('abc')
  })
})
