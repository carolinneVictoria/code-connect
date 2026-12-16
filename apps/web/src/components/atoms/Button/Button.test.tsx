import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('calls onClick and renders icon', async () => {
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} icon={<span data-testid="icon">→</span>}>
        Login
      </Button>,
    )
    await userEvent.click(screen.getByRole('button', { name: /login/i }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('supports the outline variant and content-width', () => {
    render(
      <Button variant="outline" fullWidth={false}>
        Descartar
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Descartar' })
    expect(button).toHaveClass('border-primary')
    expect(button).not.toHaveClass('w-full')
  })
})
