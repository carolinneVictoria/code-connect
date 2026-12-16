import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedTabs } from './FeedTabs'

describe('FeedTabs', () => {
  it('marks the current sort and reports changes', async () => {
    const onChange = vi.fn()
    render(<FeedTabs value="recent" onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Recentes' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    expect(onChange).toHaveBeenCalledWith('popular')
  })
})
