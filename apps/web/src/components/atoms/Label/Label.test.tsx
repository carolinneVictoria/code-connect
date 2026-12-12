import { render, screen } from '@testing-library/react'
import { Label } from './Label'

describe('Label', () => {
  it('renders text bound to htmlFor', () => {
    render(<Label htmlFor="x">Senha</Label>)
    expect(screen.getByText('Senha')).toHaveAttribute('for', 'x')
  })
})
