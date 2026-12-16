import { useCallback, useEffect, useState } from 'react'
import { isCancel } from 'axios'
import { listComments, type CommentThread } from '../services/api'

export function useComments(postId: string) {
  const [threads, setThreads] = useState<CommentThread[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    listComments(postId, ctrl.signal)
      .then((data) => {
        setThreads(data)
        setError(false)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (isCancel(err)) return
        setError(true)
        setLoading(false)
      })
    return () => ctrl.abort()
  }, [postId, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { threads, loading, error, reload }
}
