import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { User, UserRecord } from './entities/user.entity.js';

const toUser = ({ passwordHash: _hash, ...user }: UserRecord): User => user;

@Injectable()
export class UsersRepository {
  private readonly records: UserRecord[] = [];

  findByEmail(email: string): User | null {
    const found = this.byEmail(email);
    return found ? toUser(found) : null;
  }

  findCredentials(email: string): { user: User; passwordHash: string } | null {
    const found = this.byEmail(email);
    return found ? { user: toUser(found), passwordHash: found.passwordHash } : null;
  }

  findById(id: string): User | null {
    const found = this.records.find((r) => r.id === id);
    return found ? toUser(found) : null;
  }

  create(data: { name: string; email: string; passwordHash: string }): User {
    const record: UserRecord = {
      id: randomUUID(),
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      createdAt: new Date(),
    };
    this.records.push(record);
    return toUser(record);
  }

  updatePasswordHash(id: string, passwordHash: string): void {
    const found = this.records.find((r) => r.id === id);
    if (found) found.passwordHash = passwordHash;
  }

  private byEmail(email: string): UserRecord | undefined {
    const normalized = email.toLowerCase();
    return this.records.find((r) => r.email === normalized);
  }
}
