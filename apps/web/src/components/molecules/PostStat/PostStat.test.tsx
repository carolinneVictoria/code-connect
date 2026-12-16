import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { PostStat } from './PostStat'

describe('PostStat', () => {
  it('renders a pressable button with count in its accessible name', async () => {
    const onClick = vi.fn()
    render(<PostStat icon="code" label="Curtir" count={12} pressed onClick={onClick} />)
    const button = screen.getByRole('button', { name: 'Curtir: 12' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('renders a link when given a destination', () => {
    renderWithRouter(<PostStat icon="chat" label="Comentários" count={3} to="/posts/1#comentarios" />)
    expect(screen.getByRole('link', { name: 'Comentários: 3' })).toHaveAttribute('href', '/posts/1#comentarios')
  })
})
