import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { Link } from './Link'

describe('Link', () => {
  it('renders an anchor with the target href', () => {
    renderWithRouter(<Link to="/cadastro">Crie seu cadastro!</Link>)
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute('href', '/cadastro')
  })
})
