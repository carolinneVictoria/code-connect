export interface PostAuthor {
  id: string;
  username: string;
  name: string;
}

export interface PostSummary {
  id: string;
  title: string;
  body: string;
  tags: string[];
  thumbnailUrl: string | null;
  createdAt: Date;
  author: PostAuthor;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
}

export interface PostDetail extends PostSummary {
  code: string | null;
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  createdAt: Date;
  author: PostAuthor;
}

export interface CommentThread extends Comment {
  replies: Comment[];
}

export type PostSort = 'recent' | 'popular';

export interface ListPostsParams {
  q?: string;
  tags: string[];
  sort: PostSort;
  page: number;
  limit: number;
}
