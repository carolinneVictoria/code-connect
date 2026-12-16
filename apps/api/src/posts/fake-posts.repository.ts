import type { Comment, ListPostsParams, PostDetail, PostSummary } from './entities/post.entity.js';
import type { NewComment, NewPost, PostsRepository } from './posts.repository.js';

const author = { id: 'user-1', username: 'maria', name: 'Maria Silva' };

/** Dublê em memória de PostsRepository, só para testes unitários (dados fictícios). */
export class FakePostsRepository implements Pick<PostsRepository, keyof PostsRepository> {
  posts: PostDetail[] = [];
  comments: Comment[] = [];
  likes = new Set<string>();
  private seq = 0;

  async list(params: ListPostsParams, _viewerId: string | null): Promise<{ data: PostSummary[]; total: number }> {
    const data = this.posts.filter((p) => params.tags.every((t) => p.tags.includes(t)));
    return { data, total: data.length };
  }

  async findById(id: string) {
    return this.posts.find((p) => p.id === id) ?? null;
  }

  async exists(id: string) {
    return this.posts.some((p) => p.id === id);
  }

  async create(data: NewPost) {
    const id = `post-${++this.seq}`;
    this.posts.push({
      id,
      title: data.title,
      body: data.body,
      code: data.code,
      tags: data.tags,
      thumbnailUrl: data.thumbnailUrl,
      createdAt: new Date(),
      author,
      likesCount: 0,
      commentsCount: 0,
      likedByMe: false,
    });
    return id;
  }

  async like(postId: string, userId: string) {
    this.likes.add(`${postId}:${userId}`);
  }

  async unlike(postId: string, userId: string) {
    this.likes.delete(`${postId}:${userId}`);
  }

  async listComments(postId: string) {
    return this.comments.filter((c) => c.postId === postId);
  }

  async findComment(id: string) {
    return this.comments.find((c) => c.id === id) ?? null;
  }

  async createComment(data: NewComment) {
    const id = `comment-${++this.seq}`;
    this.comments.push({ id, ...data, createdAt: new Date(), author });
    return id;
  }

  async topTags() {
    return [];
  }
}
