import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../entities/user.entity.js';

export class UserResponseDto {
  @ApiProperty({ format: 'uuid', example: '3f0c1c1e-6d1a-4b8e-9a53-0d6b7f1d2a10' })
  id: string;

  @ApiProperty({ example: 'Maria Silva' })
  name: string;

  @ApiProperty({ example: 'maria.silva' })
  username: string;

  @ApiProperty({ example: 'maria@example.com', format: 'email' })
  email: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  static from(user: User): UserResponseDto {
    const { id, name, username, email, createdAt } = user;
    return { id, name, username, email, createdAt };
  }
}
