import { ConflictException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  const hasher = { hash: vi.fn(async (p: string) => `hash:${p}`) };
  let repo: UsersRepository;
  let service: UsersService;

  beforeEach(() => {
    repo = new UsersRepository();
    service = new UsersService(repo, hasher as never);
  });

  it('cria usuário com senha hasheada e sem expor o hash', async () => {
    const user = await service.register({ name: 'Maria', email: 'Maria@Example.com', password: 'senha-mock-1' });
    expect(user).not.toHaveProperty('passwordHash');
    expect(user.email).toBe('maria@example.com');
    expect(repo.findCredentials('maria@example.com')?.passwordHash).toBe('hash:senha-mock-1');
  });

  it('lança 409 para email duplicado (case-insensitive)', async () => {
    await service.register({ name: 'Maria', email: 'maria@example.com', password: 'senha-mock-1' });
    await expect(
      service.register({ name: 'Outra', email: 'MARIA@example.com', password: 'senha-mock-2' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
