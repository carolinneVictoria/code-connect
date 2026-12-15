import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { User } from '../users/entities/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.users.findCredentials(email);
    // Sem conta, verifica contra hash dummy (PasswordHasher) para não vazar existência por timing.
    const ok = await this.passwordHasher.verify(password, found?.passwordHash);
    if (!found || !ok) return null;
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.users.updatePasswordHash(found.user.id, await this.passwordHasher.hash(password));
    }
    return found.user;
  }
}
