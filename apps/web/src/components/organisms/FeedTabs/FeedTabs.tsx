import type { PostSort } from '../../../services/api'

type FeedTabsProps = { value: PostSort; onChange: (sort: PostSort) => void }

const TABS: { value: PostSort; label: string }[] = [
  { value: 'recent', label: 'Recentes' },
  { value: 'popular', label: 'Populares' },
]

export function FeedTabs({ value, onChange }: FeedTabsProps) {
  return (
    <div role="group" aria-label="Ordenar posts" className="flex justify-center gap-6">
      {TABS.map((tab) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab.value)}
            className={`cursor-pointer px-1 text-2xl ${active ? 'font-semibold text-primary underline' : 'text-subtle hover:text-text'}`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
