import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('toggles when clicking the label', async () => {
    render(<Checkbox label="Lembrar-me" />)
    const box = screen.getByLabelText('Lembrar-me')
    expect(box).not.toBeChecked()
    await userEvent.click(screen.getByText('Lembrar-me'))
    expect(box).toBeChecked()
  })
})
