import { fireEvent, render, screen } from '@testing-library/react'
import { PostThumbnail } from './PostThumbnail'

describe('PostThumbnail', () => {
  it('shows the image when there is a url', () => {
    render(<PostThumbnail src="/uploads/posts/a.png" alt="Prévia" />)
    expect(screen.getByRole('img', { name: 'Prévia' })).toHaveAttribute('src', '/uploads/posts/a.png')
    expect(screen.queryByTestId('thumbnail-placeholder')).not.toBeInTheDocument()
  })

  it('shows the placeholder when the post has no thumbnail', () => {
    render(<PostThumbnail src={null} />)
    expect(screen.getByTestId('thumbnail-placeholder')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('falls back to the placeholder when the image fails to load', () => {
    render(<PostThumbnail src="/uploads/posts/quebrada.png" alt="Prévia" />)
    fireEvent.error(screen.getByRole('img', { name: 'Prévia' }))
    expect(screen.getByTestId('thumbnail-placeholder')).toBeInTheDocument()
  })

  it('retries when the src changes after a failure', () => {
    const { rerender } = render(<PostThumbnail src="/a.png" alt="Prévia" />)
    fireEvent.error(screen.getByRole('img', { name: 'Prévia' }))
    rerender(<PostThumbnail src="/b.png" alt="Prévia" />)
    expect(screen.getByRole('img', { name: 'Prévia' })).toHaveAttribute('src', '/b.png')
  })
})
