import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListTagsQueryDto } from './dto/list-tags-query.dto.js';
import { TagCountDto } from './dto/post-response.dto.js';
import { PostsService } from './posts.service.js';

@ApiTags('tags')
@Public()
@Controller('tags')
export class TagsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Tags mais usadas' })
  @ApiOkResponse({ type: [TagCountDto] })
  list(@Query() { limit }: ListTagsQueryDto): Promise<TagCountDto[]> {
    return this.posts.topTags(limit);
  }
}
