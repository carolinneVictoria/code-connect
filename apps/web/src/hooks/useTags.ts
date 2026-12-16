import { useEffect, useState } from 'react'
import { listTags, type TagCount } from '../services/api'

/** Tags mais usadas (chips de sugestão). Falhar aqui não deve quebrar o feed. */
export function useTags(limit = 5): TagCount[] {
  const [tags, setTags] = useState<TagCount[]>([])
  useEffect(() => {
    const ctrl = new AbortController()
    listTags(limit, ctrl.signal)
      .then(setTags)
      .catch(() => {})
    return () => ctrl.abort()
  }, [limit])
  return tags
}
