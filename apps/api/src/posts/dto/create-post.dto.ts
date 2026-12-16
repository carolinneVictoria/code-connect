import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { normalizeTags } from '../tags.js';

/** Enviado como multipart/form-data (campo opcional `thumbnail` com o arquivo). */
export class CreatePostDto {
  @ApiProperty({ example: 'React do zero ao herói', minLength: 3, maxLength: 120 })
  @IsString()
  @Length(3, 120)
  title: string;

  @ApiProperty({ example: 'Um passo a passo de componentes e hooks.', minLength: 1, maxLength: 2000 })
  @IsString()
  @Length(1, 2000)
  body: string;

  @ApiPropertyOptional({ example: 'const soma = (a, b) => a + b', maxLength: 10000 })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  code?: string;

  @ApiPropertyOptional({ type: [String], example: ['react', 'front-end'], description: 'Até 8 tags de até 30 caracteres.' })
  @IsOptional()
  @Transform(({ value }) => normalizeTags(value))
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @Length(1, 30, { each: true })
  tags: string[] = [];

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Imagem PNG, JPEG ou WebP de até 2 MB.' })
  @IsOptional()
  thumbnail?: unknown;
}
