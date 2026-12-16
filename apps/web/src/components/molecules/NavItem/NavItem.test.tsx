import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { NavItem } from './NavItem'

describe('NavItem', () => {
  it('renders a link and marks the active page', () => {
    renderWithRouter(<NavItem icon="feed" label="Feed" to="/" active />)
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders a button when there is no destination', async () => {
    const onClick = vi.fn()
    render(<NavItem icon="logout" label="Sair" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
