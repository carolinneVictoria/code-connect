import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Achei muito bom seu código, parabéns!', minLength: 1, maxLength: 1000 })
  @IsString()
  @Length(1, 1000)
  body: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Comentário raiz que está sendo respondido (apenas 1 nível).' })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
