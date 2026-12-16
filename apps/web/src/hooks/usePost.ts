import { useEffect, useState } from 'react'
import { isAxiosError, isCancel } from 'axios'
import { getPost, type PostDetail } from '../services/api'

type State = { post: PostDetail | null; loading: boolean; notFound: boolean; error: boolean }

/** Carrega um post; refaz ao trocar de id ou de sessão (por causa de `likedByMe`). */
export function usePost(id: string | undefined, viewerId: string | null): State {
  const [state, setState] = useState<State>({ post: null, loading: true, notFound: false, error: false })

  useEffect(() => {
    if (!id) return
    const ctrl = new AbortController()
    setState((s) => ({ ...s, loading: true, notFound: false, error: false }))
    getPost(id, ctrl.signal)
      .then((post) => setState({ post, loading: false, notFound: false, error: false }))
      .catch((err: unknown) => {
        if (isCancel(err)) return
        const notFound = isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 400)
        setState({ post: null, loading: false, notFound, error: !notFound })
      })
    return () => ctrl.abort()
  }, [id, viewerId])

  return state
}
