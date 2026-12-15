import { HomePage } from '../../components/pages/HomePage'
import { LoginPage } from '../../components/pages/LoginPage'
import { SignUpPage } from '../../components/pages/SignUpPage'
import { renderWithRouter } from '../renderWithRouter'
import { axe } from '../axe'

describe('a11y (WCAG 2.x AA) — páginas', () => {
  it('LoginPage não tem violações', async () => {
    const { container } = renderWithRouter(<LoginPage />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('SignUpPage não tem violações', async () => {
    const { container } = renderWithRouter(<SignUpPage />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('HomePage não tem violações', async () => {
    const { container } = renderWithRouter(<HomePage />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
