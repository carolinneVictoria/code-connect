import type { PostSummary } from '../../../services/api'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Text } from '../../atoms/Text'
import { PostCard } from '../PostCard'

type PostGridProps = {
  posts: PostSummary[]
  loading: boolean
  error: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export function PostGrid({ posts, loading, error, hasMore, onLoadMore }: PostGridProps) {
  return (
    <div className="flex flex-col gap-6">
      {posts.length > 0 && (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      )}
      {loading && (
        <p role="status" className="text-center text-lg text-muted">
          Carregando posts...
        </p>
      )}
      {error && <Alert>Não foi possível carregar os posts. Tente novamente.</Alert>}
      {!loading && !error && posts.length === 0 && <Text variant="muted">Nenhum post encontrado.</Text>}
      {!loading && hasMore && (
        <Button variant="outline" fullWidth={false} className="self-center" onClick={onLoadMore}>
          Carregar mais
        </Button>
      )}
    </div>
  )
}
