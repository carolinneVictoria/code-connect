import { screen } from '@testing-library/react'
import { renderWithRouter } from '../../../test/renderWithRouter'
import { RememberMeRow } from './RememberMeRow'

describe('RememberMeRow', () => {
  it('renders checkbox and forgot-password link', () => {
    renderWithRouter(<RememberMeRow />)
    expect(screen.getByLabelText('Lembrar-me')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toBeInTheDocument()
  })
})
