import { ConflictException } from '@nestjs/common';
import { slugifyUsername } from './username.js';
import type { User } from './entities/user.entity.js';
import type { UsersRepository } from './users.repository.js';

type Row = User & { passwordHash: string };

/** Dublê em memória de UsersRepository, só para testes unitários (dados fictícios). */
export class FakeUsersRepository implements Pick<UsersRepository, keyof UsersRepository> {
  private rows: Row[] = [];

  private strip({ passwordHash: _h, ...user }: Row): User {
    return user;
  }

  async findByEmail(email: string) {
    const r = this.rows.find((x) => x.email === email.toLowerCase());
    return r ? this.strip(r) : null;
  }

  async findCredentials(email: string) {
    const r = this.rows.find((x) => x.email === email.toLowerCase());
    return r ? { user: this.strip(r), passwordHash: r.passwordHash } : null;
  }

  async findById(id: string) {
    const r = this.rows.find((x) => x.id === id);
    return r ? this.strip(r) : null;
  }

  async create(data: { name: string; email: string; passwordHash: string }) {
    const email = data.email.toLowerCase();
    if (this.rows.some((x) => x.email === email)) throw new ConflictException('Email already registered');
    let attempt = 0;
    while (this.rows.some((x) => x.username === slugifyUsername(data.name, attempt))) attempt++;
    const row: Row = { id: crypto.randomUUID(), name: data.name, username: slugifyUsername(data.name, attempt), email, passwordHash: data.passwordHash, createdAt: new Date() };
    this.rows.push(row);
    return this.strip(row);
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    const r = this.rows.find((x) => x.id === id);
    if (r) r.passwordHash = passwordHash;
  }
}
