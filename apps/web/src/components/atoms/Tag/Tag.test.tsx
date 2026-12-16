import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tag } from './Tag'

describe('Tag', () => {
  it('renders static text by default', () => {
    render(<Tag>react</Tag>)
    expect(screen.getByText('react')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('toggles as a filter button', async () => {
    const onClick = vi.fn()
    render(<Tag onClick={onClick} active>react</Tag>)
    const button = screen.getByRole('button', { name: 'react' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('removes with an accessible button', async () => {
    const onRemove = vi.fn()
    render(<Tag onRemove={onRemove} active>front-end</Tag>)
    await userEvent.click(screen.getByRole('button', { name: 'Remover front-end' }))
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
