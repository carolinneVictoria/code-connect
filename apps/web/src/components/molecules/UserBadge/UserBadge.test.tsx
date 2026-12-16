import { render, screen } from '@testing-library/react'
import { UserBadge } from './UserBadge'

describe('UserBadge', () => {
  it('shows the handle with @', () => {
    render(<UserBadge username="julio" />)
    expect(screen.getByText('@julio')).toBeInTheDocument()
  })
})
