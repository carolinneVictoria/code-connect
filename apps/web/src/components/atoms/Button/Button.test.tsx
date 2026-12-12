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
})
