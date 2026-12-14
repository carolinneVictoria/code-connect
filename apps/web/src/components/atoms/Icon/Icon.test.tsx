import { render } from '@testing-library/react'
import { Icon } from './Icon'

describe('Icon', () => {
  it('renders a decorative material icon', () => {
    const { container } = render(<Icon name="login" />)
    const icon = container.querySelector('.material-icons')
    expect(icon).toHaveTextContent('login')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })
})
