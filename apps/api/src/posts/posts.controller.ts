import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Authenticate, CurrentUser, Public } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import type { User } from '../users/entities/user.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import { CommentDto, CommentThreadDto, PostDetailDto, PostListDto } from './dto/post-response.dto.js';
import { PostsService } from './posts.service.js';
import { MAX_THUMBNAIL_BYTES, THUMBNAIL_MIME } from './uploads.js';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  @Authenticate({ optional: true })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Feed de posts (busca full-text, filtro por tags, ordenação e paginação)' })
  @ApiOkResponse({ type: PostListDto })
  @ApiBadRequestResponse({ description: 'Parâmetros de consulta inválidos.' })
  list(@Query() query: ListPostsQueryDto, @CurrentUser() user: User | null): Promise<PostListDto> {
    return this.posts.list(query, user?.id ?? null);
  }

  @Get(':id')
  @Authenticate({ optional: true })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Detalhes de um post' })
  @ApiOkResponse({ type: PostDetailDto })
  @ApiNotFoundResponse({ description: 'Post não encontrado.' })
  get(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User | null): Promise<PostDetailDto> {
    return this.posts.get(id, user?.id ?? null);
  }

  @Post()
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('thumbnail', { limits: { fileSize: MAX_THUMBNAIL_BYTES } }))
  @ApiOperation({ summary: 'Criar post (usuário logado)' })
  @ApiCreatedResponse({ type: PostDetailDto, description: 'Post criado. Header Location aponta para o recurso.' })
  @ApiBadRequestResponse({ description: 'Payload ou imagem inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido ou expirado.' })
  async create(
    @Body() dto: CreatePostDto,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_THUMBNAIL_BYTES }),
          new FileTypeValidator({ fileType: THUMBNAIL_MIME }),
        ],
      }),
    )
    thumbnail: { buffer: Buffer; mimetype: string } | undefined,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PostDetailDto> {
    const post = await this.posts.create(user.id, dto, thumbnail);
    res.location(`/v1/posts/${post.id}`);
    return post;
  }

  @Put(':id/likes/me')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Curtir o post (idempotente)' })
  @ApiNoContentResponse({ description: 'Post curtido.' })
  @ApiNotFoundResponse({ description: 'Post não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido ou expirado.' })
  async like(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User): Promise<void> {
    await this.posts.like(id, user.id);
  }

  @Delete(':id/likes/me')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover a curtida (idempotente)' })
  @ApiNoContentResponse({ description: 'Curtida removida.' })
  @ApiNotFoundResponse({ description: 'Post não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido ou expirado.' })
  async unlike(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User): Promise<void> {
    await this.posts.unlike(id, user.id);
  }

  @Public()
  @Get(':id/comments')
  @ApiOperation({ summary: 'Comentários do post (raízes com respostas, mais antigos primeiro)' })
  @ApiOkResponse({ type: [CommentThreadDto] })
  @ApiNotFoundResponse({ description: 'Post não encontrado.' })
  listComments(@Param('id', ParseUUIDPipe) id: string): Promise<CommentThreadDto[]> {
    return this.posts.listComments(id);
  }

  @Public()
  @Get(':id/comments/:commentId')
  @ApiOperation({ summary: 'Um comentário do post' })
  @ApiOkResponse({ type: CommentDto })
  @ApiNotFoundResponse({ description: 'Comentário não encontrado.' })
  getComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
  ): Promise<CommentDto> {
    return this.posts.getComment(id, commentId);
  }

  @Post(':id/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Comentar ou responder (usuário logado)' })
  @ApiCreatedResponse({ type: CommentDto, description: 'Comentário criado. Header Location aponta para o recurso.' })
  @ApiBadRequestResponse({ description: 'Payload inválido.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido ou expirado.' })
  @ApiNotFoundResponse({ description: 'Post ou comentário-pai não encontrado.' })
  @ApiUnprocessableEntityResponse({ description: 'Resposta a uma resposta, ou pai de outro post.' })
  async createComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CommentDto> {
    const comment = await this.posts.createComment(id, user.id, dto);
    res.location(`/v1/posts/${id}/comments/${comment.id}`);
    return comment;
  }
}
