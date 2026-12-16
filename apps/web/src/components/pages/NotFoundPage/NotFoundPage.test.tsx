import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { NotFoundPage } from './NotFoundPage'

describe('NotFoundPage', () => {
  it('explains and links back to the feed', () => {
    renderWithRouter(<NotFoundPage />)
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao feed' })).toHaveAttribute('href', '/')
  })
})
