import { useCallback, useEffect, useRef, useState } from 'react'
import { isCancel } from 'axios'
import { listPosts, type PostSort, type PostSummary } from '../services/api'

const PAGE_SIZE = 12

type Filters = { q: string; tags: string[]; sort: PostSort; viewerId: string | null }

/**
 * Feed paginado. Refaz a busca quando filtros ou a sessão mudam
 * (a resposta depende do usuário por causa de `likedByMe`).
 */
export function usePosts({ q, tags, sort, viewerId }: Filters) {
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const tagsKey = tags.join(',')
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    controller.current?.abort()
    const ctrl = new AbortController()
    controller.current = ctrl
    setLoading(true)
    setError(false)
    listPosts({ q, tags: tagsKey ? tagsKey.split(',') : [], sort, page, limit: PAGE_SIZE }, ctrl.signal)
      .then((res) => {
        setPosts((prev) => (page === 1 ? res.data : [...prev, ...res.data]))
        setTotal(res.meta.total)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (isCancel(err)) return
        setError(true)
        setLoading(false)
      })
    return () => ctrl.abort()
  }, [q, tagsKey, sort, viewerId, page])

  // Qualquer mudança de filtro/sessão volta para a primeira página.
  const [prevKey, setPrevKey] = useState(`${q}|${tagsKey}|${sort}|${viewerId}`)
  const key = `${q}|${tagsKey}|${sort}|${viewerId}`
  if (key !== prevKey) {
    setPrevKey(key)
    setPage(1)
  }

  const loadMore = useCallback(() => setPage((p) => p + 1), [])

  return { posts, total, loading, error, hasMore: posts.length < total, loadMore }
}
