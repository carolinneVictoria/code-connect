import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import type { CreateCommentDto } from './dto/create-comment.dto.js';
import type { CreatePostDto } from './dto/create-post.dto.js';
import type { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import type { Comment, CommentThread, PostDetail, PostSummary } from './entities/post.entity.js';
import { PostsRepository } from './posts.repository.js';
import { saveThumbnail } from './uploads.js';

@Injectable()
export class PostsService {
  constructor(private readonly repo: PostsRepository) {}

  async list(query: ListPostsQueryDto, viewerId: string | null) {
    const { data, total } = await this.repo.list(
      { q: query.q?.trim() || undefined, tags: query.tags, sort: query.sort, page: query.page, limit: query.limit },
      viewerId,
    );
    return { data: data satisfies PostSummary[], meta: { page: query.page, limit: query.limit, total } };
  }

  async get(id: string, viewerId: string | null): Promise<PostDetail> {
    const post = await this.repo.findById(id, viewerId);
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(
    authorId: string,
    dto: CreatePostDto,
    thumbnail?: { buffer: Buffer; mimetype: string },
  ): Promise<PostDetail> {
    const thumbnailUrl = thumbnail ? await saveThumbnail(thumbnail) : null;
    const id = await this.repo.create({
      authorId,
      title: dto.title.trim(),
      body: dto.body.trim(),
      code: dto.code?.trim() || null,
      tags: dto.tags,
      thumbnailUrl,
    });
    return this.get(id, authorId);
  }

  async like(postId: string, userId: string): Promise<void> {
    await this.assertPostExists(postId);
    await this.repo.like(postId, userId);
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.assertPostExists(postId);
    await this.repo.unlike(postId, userId);
  }

  async listComments(postId: string): Promise<CommentThread[]> {
    await this.assertPostExists(postId);
    const all = await this.repo.listComments(postId);
    const repliesByParent = new Map<string, Comment[]>();
    for (const c of all) {
      if (!c.parentId) continue;
      repliesByParent.set(c.parentId, [...(repliesByParent.get(c.parentId) ?? []), c]);
    }
    return all.filter((c) => !c.parentId).map((c) => ({ ...c, replies: repliesByParent.get(c.id) ?? [] }));
  }

  async getComment(postId: string, commentId: string): Promise<Comment> {
    const comment = await this.repo.findComment(commentId);
    if (!comment || comment.postId !== postId) throw new NotFoundException('Comment not found');
    return comment;
  }

  async createComment(postId: string, authorId: string, dto: CreateCommentDto): Promise<Comment> {
    await this.assertPostExists(postId);
    if (dto.parentId) {
      const parent = await this.repo.findComment(dto.parentId);
      if (!parent) throw new NotFoundException('Parent comment not found');
      if (parent.postId !== postId) throw new UnprocessableEntityException('Parent comment belongs to another post');
      if (parent.parentId) throw new UnprocessableEntityException('Replies are limited to one level');
    }
    const id = await this.repo.createComment({
      postId,
      authorId,
      parentId: dto.parentId ?? null,
      body: dto.body.trim(),
    });
    return this.getComment(postId, id);
  }

  topTags(limit: number) {
    return this.repo.topTags(limit);
  }

  private async assertPostExists(id: string): Promise<void> {
    if (!(await this.repo.exists(id))) throw new NotFoundException('Post not found');
  }
}
