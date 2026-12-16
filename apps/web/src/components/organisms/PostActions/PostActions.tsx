import { useState } from 'react'
import { useLocation } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { likePost, unlikePost, type PostSummary } from '../../../services/api'
import { loginState } from '../../../utils/redirect'
import { PostStat } from '../../molecules/PostStat'

type PostActionsProps = {
  post: Pick<PostSummary, 'id' | 'title' | 'likesCount' | 'likedByMe' | 'commentsCount'>
}

/** Curtir (só logado), compartilhar e ir para os comentários. Visitante vê o contador, mas o curtir leva ao login. */
export function PostActions(props: PostActionsProps) {
  const { user } = useAuth()
  // Recomeça do dado do servidor quando o post ou a sessão mudam (likedByMe depende do usuário).
  return <Actions key={`${props.post.id}:${user?.id ?? ''}:${props.post.likedByMe}`} {...props} loggedIn={!!user} />
}

function Actions({ post, loggedIn }: PostActionsProps & { loggedIn: boolean }) {
  const location = useLocation()
  const [liked, setLiked] = useState(post.likedByMe)
  const [likes, setLikes] = useState(post.likesCount)
  const [message, setMessage] = useState('')

  async function toggleLike() {
    const next = !liked
    setLiked(next)
    setLikes((n) => n + (next ? 1 : -1))
    setMessage('')
    try {
      await (next ? likePost(post.id) : unlikePost(post.id))
    } catch {
      setLiked(!next)
      setLikes((n) => n + (next ? -1 : 1))
      setMessage('Não foi possível atualizar a curtida. Tente novamente.')
    }
  }

  async function share() {
    const url = `${window.location.origin}/posts/${post.id}`
    try {
      if (navigator.share) await navigator.share({ title: post.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setMessage('Link copiado!')
      }
    } catch {
      // compartilhamento cancelado pelo usuário: nada a fazer.
    }
  }

  return (
    <div className="flex items-center gap-4">
      {loggedIn ? (
        <PostStat icon="code" label="Curtir" count={likes} active={liked} pressed={liked} onClick={toggleLike} />
      ) : (
        <PostStat
          icon="code"
          label="Entre para curtir"
          count={likes}
          to="/login"
          state={loginState(`${location.pathname}${location.search}`)}
        />
      )}
      <PostStat icon="share" label="Compartilhar" onClick={share} />
      <PostStat icon="chat" label="Comentários" count={post.commentsCount} to={`/posts/${post.id}#comentarios`} />
      <p role="status" className="text-xs text-muted">
        {message}
      </p>
    </div>
  )
}
