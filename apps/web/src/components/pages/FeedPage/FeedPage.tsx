import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { usePosts } from '../../../hooks/usePosts'
import { useTags } from '../../../hooks/useTags'
import type { PostSort } from '../../../services/api'
import { FeedFilters } from '../../organisms/FeedFilters'
import { FeedTabs } from '../../organisms/FeedTabs'
import { PostGrid } from '../../organisms/PostGrid'

const SEARCH_DEBOUNCE_MS = 300

/** Feed público. Busca, tags e aba ficam na URL (`?q=&tags=&sort=`), então o botão voltar e links funcionam. */
export function FeedPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tagsParam = params.get('tags') ?? ''
  const tags = useMemo(() => tagsParam.split(',').filter(Boolean), [tagsParam])
  const sort: PostSort = params.get('sort') === 'popular' ? 'popular' : 'recent'

  const [text, setText] = useState(q)
  const lastPushed = useRef(q)

  const update = useCallback(
    (patch: { q?: string; tags?: string[]; sort?: PostSort }, replace = false) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        const set = (key: string, value: string | undefined) => (value ? next.set(key, value) : next.delete(key))
        if (patch.q !== undefined) set('q', patch.q.trim())
        if (patch.tags !== undefined) set('tags', patch.tags.join(','))
        if (patch.sort !== undefined) set('sort', patch.sort === 'popular' ? 'popular' : undefined)
        return next
      },
      { replace },
    )
    },
    [setParams],
  )

  // Digitação → URL (com debounce). A busca em si roda no backend (full-text).
  useEffect(() => {
    if (text.trim() === q) return
    const timer = setTimeout(() => {
      lastPushed.current = text.trim()
      update({ q: text }, true)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, q, update])

  // URL → campo (botão voltar, "Limpar tudo"), sem sobrescrever o que o usuário está digitando.
  useEffect(() => {
    if (q === lastPushed.current) return
    lastPushed.current = q
    setText(q)
  }, [q])

  const { posts, loading, error, hasMore, loadMore } = usePosts({ q, tags, sort, viewerId: user?.id ?? null })
  const suggested = useTags().map((t) => t.name)

  function toggleTag(tag: string) {
    update({ tags: tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag] })
  }

  function clearAll() {
    lastPushed.current = ''
    setText('')
    update({ q: '', tags: [] })
  }

  return (
    <div className="flex flex-col gap-14">
      <h1 className="sr-only">Feed de posts</h1>
      <FeedFilters
        query={text}
        onQueryChange={setText}
        selectedTags={tags}
        suggestedTags={suggested}
        onToggleTag={toggleTag}
        onClear={clearAll}
      />
      <div className="flex flex-col gap-8">
        <FeedTabs value={sort} onChange={(next) => update({ sort: next })} />
        <PostGrid posts={posts} loading={loading} error={error} hasMore={hasMore} onLoadMore={loadMore} />
      </div>
    </div>
  )
}
