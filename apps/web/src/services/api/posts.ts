import { api } from './client'

export type PostAuthor = { id: string; username: string; name: string }

export type PostSummary = {
  id: string
  title: string
  body: string
  tags: string[]
  /** null quando o post não tem imagem: a interface exibe um placeholder. */
  thumbnailUrl: string | null
  createdAt: string
  author: PostAuthor
  likesCount: number
  commentsCount: number
  likedByMe: boolean
}

export type PostDetail = PostSummary & { code: string | null }

export type Comment = {
  id: string
  postId: string
  parentId: string | null
  body: string
  createdAt: string
  author: PostAuthor
}

export type CommentThread = Comment & { replies: Comment[] }

export type TagCount = { name: string; count: number }

export type PostSort = 'recent' | 'popular'

export type Paginated<T> = { data: T[]; meta: { page: number; limit: number; total: number } }

export type ListPostsParams = {
  q?: string
  tags?: string[]
  sort?: PostSort
  page?: number
  limit?: number
}

export type NewPostInput = {
  title: string
  body: string
  code?: string
  tags: string[]
  thumbnail?: File | null
}

export async function listPosts(params: ListPostsParams, signal?: AbortSignal): Promise<Paginated<PostSummary>> {
  const { q, tags, sort, page, limit } = params
  const { data } = await api.get<Paginated<PostSummary>>('/posts', {
    params: { q: q || undefined, tags: tags?.length ? tags.join(',') : undefined, sort, page, limit },
    signal,
  })
  return data
}

export async function getPost(id: string, signal?: AbortSignal): Promise<PostDetail> {
  const { data } = await api.get<PostDetail>(`/posts/${id}`, { signal })
  return data
}

export async function createPost(input: NewPostInput): Promise<PostDetail> {
  const form = new FormData()
  form.append('title', input.title)
  form.append('body', input.body)
  if (input.code) form.append('code', input.code)
  for (const tag of input.tags) form.append('tags', tag)
  if (input.thumbnail) form.append('thumbnail', input.thumbnail)
  const { data } = await api.post<PostDetail>('/posts', form)
  return data
}

export async function likePost(id: string): Promise<void> {
  await api.put(`/posts/${id}/likes/me`)
}

export async function unlikePost(id: string): Promise<void> {
  await api.delete(`/posts/${id}/likes/me`)
}

export async function listComments(postId: string, signal?: AbortSignal): Promise<CommentThread[]> {
  const { data } = await api.get<CommentThread[]>(`/posts/${postId}/comments`, { signal })
  return data
}

export async function createComment(postId: string, body: string, parentId?: string): Promise<Comment> {
  const { data } = await api.post<Comment>(`/posts/${postId}/comments`, { body, parentId })
  return data
}

export async function listTags(limit = 5, signal?: AbortSignal): Promise<TagCount[]> {
  const { data } = await api.get<TagCount[]>('/tags', { params: { limit }, signal })
  return data
}
