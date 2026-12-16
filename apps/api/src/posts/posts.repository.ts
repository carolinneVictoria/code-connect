import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, sql, type SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema.js';
import { comments, postLikes, posts, users } from '../database/schema.js';
import type { Comment, ListPostsParams, PostDetail, PostSummary } from './entities/post.entity.js';

export interface NewPost {
  authorId: string;
  title: string;
  body: string;
  code: string | null;
  tags: string[];
  thumbnailUrl: string | null;
}

export interface NewComment {
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string;
}

const authorFields = { id: users.id, username: users.username, name: users.name };

const commentFields = {
  id: comments.id,
  postId: comments.postId,
  parentId: comments.parentId,
  body: comments.body,
  createdAt: comments.createdAt,
  author: authorFields,
};

@Injectable()
export class PostsRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase<typeof schema>) {}

  async list(params: ListPostsParams, viewerId: string | null): Promise<{ data: PostSummary[]; total: number }> {
    const conditions: SQL[] = [];
    let rank: SQL | undefined;
    if (params.q) {
      // 'portuguese' faz stemming do texto; 'simple' casa as tags (que não passam por stemming).
      const pt = sql`websearch_to_tsquery('portuguese', ${params.q})`;
      const simple = sql`websearch_to_tsquery('simple', ${params.q})`;
      conditions.push(sql`(${posts.searchVector} @@ ${pt} OR ${posts.searchVector} @@ ${simple})`);
      rank = sql`(ts_rank(${posts.searchVector}, ${pt}) + ts_rank(${posts.searchVector}, ${simple}))`;
    }
    if (params.tags.length) {
      const tags = sql.join(params.tags.map((t) => sql`${t}`), sql`, `);
      conditions.push(sql`${posts.tags} @> ARRAY[${tags}]::text[]`);
    }
    const where = conditions.length ? and(...conditions) : undefined;

    const counts = this.counts(viewerId);
    const byRecent = desc(posts.createdAt);
    const order = params.sort === 'popular' ? [desc(counts.likesCount), byRecent] : [byRecent];

    const [rows, [totalRow]] = await Promise.all([
      this.db
        .select({ ...this.summaryFields(counts) })
        .from(posts)
        .innerJoin(users, eq(users.id, posts.authorId))
        .where(where)
        .orderBy(...(rank ? [desc(rank), ...order] : order))
        .limit(params.limit)
        .offset((params.page - 1) * params.limit),
      this.db.select({ total: sql<number>`count(*)::int` }).from(posts).where(where),
    ]);
    return { data: rows, total: totalRow?.total ?? 0 };
  }

  async findById(id: string, viewerId: string | null): Promise<PostDetail | null> {
    const counts = this.counts(viewerId);
    const [row] = await this.db
      .select({ ...this.summaryFields(counts), code: posts.code })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.authorId))
      .where(eq(posts.id, id))
      .limit(1);
    return row ?? null;
  }

  async exists(id: string): Promise<boolean> {
    const [row] = await this.db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1);
    return !!row;
  }

  async create(data: NewPost): Promise<string> {
    const [row] = await this.db.insert(posts).values(data).returning({ id: posts.id });
    return row!.id;
  }

  async like(postId: string, userId: string): Promise<void> {
    await this.db.insert(postLikes).values({ postId, userId }).onConflictDoNothing();
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
  }

  async listComments(postId: string): Promise<Comment[]> {
    return this.db
      .select(commentFields)
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt), asc(comments.id));
  }

  async findComment(id: string): Promise<Comment | null> {
    const [row] = await this.db
      .select(commentFields)
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .where(eq(comments.id, id))
      .limit(1);
    return row ?? null;
  }

  async createComment(data: NewComment): Promise<string> {
    const [row] = await this.db.insert(comments).values(data).returning({ id: comments.id });
    return row!.id;
  }

  async topTags(limit: number): Promise<{ name: string; count: number }[]> {
    const result = await this.db.execute<{ name: string; count: number }>(
      sql`select tag as name, count(*)::int as count from ${posts}, unnest(${posts.tags}) as tag group by tag order by count desc, tag asc limit ${limit}`,
    );
    return result.rows;
  }

  private counts(viewerId: string | null) {
    return {
      likesCount: sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`,
      commentsCount: sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`,
      likedByMe: viewerId
        ? sql<boolean>`exists(select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.userId} = ${viewerId})`
        : sql<boolean>`false`,
    };
  }

  private summaryFields(counts: ReturnType<PostsRepository['counts']>) {
    return {
      id: posts.id,
      title: posts.title,
      body: posts.body,
      tags: posts.tags,
      thumbnailUrl: posts.thumbnailUrl,
      createdAt: posts.createdAt,
      author: authorFields,
      ...counts,
    };
  }
}
