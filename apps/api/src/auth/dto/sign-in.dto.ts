import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({ example: 'maria@example.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SUA_SENHA_AQUI', format: 'password' })
  @IsString()
  @MinLength(1)
  password: string;
}
