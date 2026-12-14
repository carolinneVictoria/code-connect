import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({ description: 'JWT para o header Authorization: Bearer <token>.' })
  accessToken: string;

  @ApiProperty({ description: 'Validade do token em segundos.', example: 900 })
  expiresIn: number;
}
