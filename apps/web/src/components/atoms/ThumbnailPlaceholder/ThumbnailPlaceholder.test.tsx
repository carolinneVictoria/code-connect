import { render, screen } from '@testing-library/react'
import { ThumbnailPlaceholder } from './ThumbnailPlaceholder'

describe('ThumbnailPlaceholder', () => {
  it('renders a decorative placeholder hidden from assistive tech', () => {
    render(<ThumbnailPlaceholder />)
    expect(screen.getByTestId('thumbnail-placeholder')).toHaveAttribute('aria-hidden', 'true')
  })
})
