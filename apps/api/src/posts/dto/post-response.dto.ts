import { ApiProperty } from '@nestjs/swagger';

export class PostAuthorDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ example: 'julio' }) username: string;
  @ApiProperty({ example: 'Júlio Andrade' }) name: string;
}

export class PostSummaryDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty() title: string;
  @ApiProperty() body: string;
  @ApiProperty({ type: [String] }) tags: string[];
  @ApiProperty({ type: String, nullable: true, example: '/uploads/posts/3f0c.png', description: 'null quando o post não tem imagem (o front exibe um placeholder).' })
  thumbnailUrl: string | null;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt: Date;
  @ApiProperty({ type: PostAuthorDto }) author: PostAuthorDto;
  @ApiProperty() likesCount: number;
  @ApiProperty() commentsCount: number;
  @ApiProperty({ description: 'Sempre false para visitantes.' }) likedByMe: boolean;
}

export class PostDetailDto extends PostSummaryDto {
  @ApiProperty({ type: String, nullable: true }) code: string | null;
}

export class PageMetaDto {
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() total: number;
}

export class PostListDto {
  @ApiProperty({ type: [PostSummaryDto] }) data: PostSummaryDto[];
  @ApiProperty({ type: PageMetaDto }) meta: PageMetaDto;
}

export class CommentDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ format: 'uuid' }) postId: string;
  @ApiProperty({ type: String, format: 'uuid', nullable: true }) parentId: string | null;
  @ApiProperty() body: string;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt: Date;
  @ApiProperty({ type: PostAuthorDto }) author: PostAuthorDto;
}

export class CommentThreadDto extends CommentDto {
  @ApiProperty({ type: [CommentDto] }) replies: CommentDto[];
}

export class TagCountDto {
  @ApiProperty({ example: 'react' }) name: string;
  @ApiProperty() count: number;
}
