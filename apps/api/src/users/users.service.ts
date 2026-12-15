import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { User } from './entities/user.entity.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register({ name, email, password }: CreateUserDto): Promise<User> {
    if (await this.users.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await this.passwordHasher.hash(password);
    return this.users.create({ name, email, passwordHash });
  }
}
