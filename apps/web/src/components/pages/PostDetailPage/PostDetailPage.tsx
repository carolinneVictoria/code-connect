import { useState } from 'react'
import { useParams } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { usePost } from '../../../hooks/usePost'
import type { PostDetail } from '../../../services/api'
import { Alert } from '../../atoms/Alert'
import { CodeBlock } from '../../atoms/CodeBlock'
import { Heading } from '../../atoms/Heading'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'
import { CommentSection } from '../../organisms/CommentSection'
import { PostCard } from '../../organisms/PostCard'

export function PostDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { post, loading, notFound, error } = usePost(id, user?.id ?? null)

  if (loading && !post) return <p role="status" className="text-lg text-muted">Carregando post...</p>
  if (notFound) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Heading size="md">Post não encontrado</Heading>
        <Text variant="muted">Ele pode ter sido removido ou o link está incorreto.</Text>
        <Link to="/" variant="primary">Voltar ao feed</Link>
      </div>
    )
  }
  if (error || !post) return <Alert>Não foi possível carregar o post. Tente novamente.</Alert>
  return <PostContent key={`${post.id}:${user?.id ?? ''}`} post={post} />
}

function PostContent({ post }: { post: PostDetail }) {
  const [newComments, setNewComments] = useState(0)
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <PostCard variant="detail" post={{ ...post, commentsCount: post.commentsCount + newComments }} />
        {post.code && (
          <section aria-labelledby="codigo-titulo" className="flex flex-col gap-2">
            <h2 id="codigo-titulo" className="text-2xl font-semibold text-subtle">
              Código:
            </h2>
            <CodeBlock code={post.code} />
          </section>
        )}
      </div>
      <CommentSection postId={post.id} onCommentCreated={() => setNewComments((n) => n + 1)} />
    </div>
  )
}
