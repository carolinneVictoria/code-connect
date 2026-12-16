import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema.js';
import { users } from '../database/schema.js';
import { slugifyUsername } from './username.js';
import type { User } from './entities/user.entity.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UNIQUE_VIOLATION = '23505';

const toUser = ({ passwordHash: _hash, ...user }: schema.UserRow): User => user;

const MAX_USERNAME_ATTEMPTS = 20;

const violatesConstraint = (err: unknown, constraint: string): boolean => {
  for (let e: unknown = err; e && typeof e === 'object'; e = (e as { cause?: unknown }).cause) {
    if ((e as { constraint?: unknown }).constraint === constraint) return true;
  }
  return false;
};

const hasPgCode = (err: unknown, code: string): boolean => {
  for (let e: unknown = err; e && typeof e === 'object'; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === code) return true;
  }
  return false;
};

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase<typeof schema>) {}

  async findByEmail(email: string): Promise<User | null> {
    const found = await this.byEmail(email);
    return found ? toUser(found) : null;
  }

  async findCredentials(email: string): Promise<{ user: User; passwordHash: string } | null> {
    const found = await this.byEmail(email);
    return found ? { user: toUser(found), passwordHash: found.passwordHash } : null;
  }

  async findById(id: string): Promise<User | null> {
    if (!UUID_RE.test(id)) return null;
    const [found] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return found ? toUser(found) : null;
  }

  async create(data: { name: string; email: string; passwordHash: string }): Promise<User> {
    for (let attempt = 0; attempt < MAX_USERNAME_ATTEMPTS; attempt++) {
      try {
        const [row] = await this.db
          .insert(users)
          .values({
            name: data.name,
            username: slugifyUsername(data.name, attempt),
            email: data.email.toLowerCase(),
            passwordHash: data.passwordHash,
          })
          .returning();
        return toUser(row!);
      } catch (err) {
        if (!hasPgCode(err, UNIQUE_VIOLATION)) throw err;
        if (!violatesConstraint(err, 'users_username_lower_unique')) {
          throw new ConflictException('Email already registered');
        }
        // colisão de username: tenta de novo com sufixo numérico
      }
    }
    throw new ConflictException('Could not allocate a username');
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, id));
  }

  private async byEmail(email: string): Promise<schema.UserRow | undefined> {
    const [found] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
      .limit(1);
    return found;
  }
}
