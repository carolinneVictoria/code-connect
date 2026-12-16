import { Link as RouterLink } from 'react-router'
import type { PostDetail, PostSummary } from '../../../services/api'
import { Tag } from '../../atoms/Tag'
import { PostThumbnail } from '../../molecules/PostThumbnail'
import { UserBadge } from '../../molecules/UserBadge'
import { PostActions } from '../PostActions'

type PostCardProps = {
  post: PostSummary | PostDetail
  /** feed: resumo clicável (grade); detail: card completo na página do post. */
  variant?: 'feed' | 'detail'
}

export function PostCard({ post, variant = 'feed' }: PostCardProps) {
  const detail = variant === 'detail'
  return (
    <article className="relative flex h-full flex-col">
      <PostThumbnail src={post.thumbnailUrl} size={variant} />
      <div className="flex flex-1 flex-col gap-4 rounded-b-lg bg-card p-4">
        <div className="flex flex-col gap-2 text-muted">
          {detail ? (
            <h1 className="text-2xl font-semibold">{post.title}</h1>
          ) : (
            <h2 className="text-lg font-semibold">
              {/* Link "esticado": o card inteiro é clicável sem aninhar elementos interativos. */}
              <RouterLink to={`/posts/${post.id}`} className="after:absolute after:inset-0 after:content-['']">
                {post.title}
              </RouterLink>
            </h2>
          )}
          <p className={`text-sm ${detail ? '' : 'line-clamp-3'}`}>{post.body}</p>
        </div>
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        )}
        <div className="relative z-10 mt-auto flex flex-wrap items-end justify-between gap-4">
          <PostActions post={post} />
          <UserBadge username={post.author.username} />
        </div>
      </div>
    </article>
  )
}
