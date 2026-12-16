import { Tag } from '../../atoms/Tag'
import { SearchBox } from '../../molecules/SearchBox'

type FeedFiltersProps = {
  query: string
  onQueryChange: (query: string) => void
  selectedTags: string[]
  /** Tags populares sugeridas pela API (as já selecionadas são mostradas à parte). */
  suggestedTags: string[]
  onToggleTag: (tag: string) => void
  onClear: () => void
}

/** Busca full-text (feita no backend) + filtro por tags. */
export function FeedFilters({ query, onQueryChange, selectedTags, suggestedTags, onToggleTag, onClear }: FeedFiltersProps) {
  const suggestions = suggestedTags.filter((t) => !selectedTags.includes(t))
  const hasFilters = query.trim() !== '' || selectedTags.length > 0
  return (
    <div className="flex flex-col gap-4">
      <SearchBox value={query} onChange={onQueryChange} />
      <div className="flex items-center justify-between gap-4">
        <ul className="flex flex-wrap items-center gap-3 sm:gap-6" aria-label="Filtrar por tag">
          {selectedTags.map((tag) => (
            <li key={tag}>
              <Tag active onRemove={() => onToggleTag(tag)}>
                {tag}
              </Tag>
            </li>
          ))}
          {suggestions.map((tag) => (
            <li key={tag}>
              <Tag onClick={() => onToggleTag(tag)}>{tag}</Tag>
            </li>
          ))}
        </ul>
        {hasFilters && (
          <button type="button" onClick={onClear} className="shrink-0 cursor-pointer text-lg text-subtle hover:text-text">
            Limpar tudo
          </button>
        )}
      </div>
    </div>
  )
}
