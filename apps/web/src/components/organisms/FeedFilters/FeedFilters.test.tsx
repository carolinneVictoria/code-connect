import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedFilters } from './FeedFilters'

function setup(props: Partial<Parameters<typeof FeedFilters>[0]> = {}) {
  const handlers = { onQueryChange: vi.fn(), onToggleTag: vi.fn(), onClear: vi.fn() }
  render(
    <FeedFilters query="" selectedTags={[]} suggestedTags={['react', 'css']} {...handlers} {...props} />,
  )
  return handlers
}

describe('FeedFilters', () => {
  it('toggles suggested tags and hides "Limpar tudo" without filters', async () => {
    const { onToggleTag } = setup()
    expect(screen.queryByRole('button', { name: 'Limpar tudo' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'react' }))
    expect(onToggleTag).toHaveBeenCalledWith('react')
  })

  it('shows selected tags with × and clears everything', async () => {
    const { onToggleTag, onClear } = setup({ selectedTags: ['css'], query: 'hooks' })
    await userEvent.click(screen.getByRole('button', { name: 'Remover css' }))
    expect(onToggleTag).toHaveBeenCalledWith('css')
    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('reports query changes', async () => {
    const { onQueryChange } = setup()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'a')
    expect(onQueryChange).toHaveBeenCalledWith('a')
  })
})
