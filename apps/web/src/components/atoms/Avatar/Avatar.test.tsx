import { render } from '@testing-library/react'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('falls back to the placeholder image', () => {
    const { container } = render(<Avatar />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar-placeholder.svg')
  })

  it('uses the given photo', () => {
    const { container } = render(<Avatar src="/foto.png" />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/foto.png')
  })
})
