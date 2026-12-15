import { PasswordHasher } from '@nestjs/authentication';
import { FakeUsersRepository } from '../users/fake-users.repository.js';
import { CredentialsService } from './credentials.service.js';

describe('CredentialsService', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  let repo: FakeUsersRepository;
  let service: CredentialsService;

  beforeEach(async () => {
    repo = new FakeUsersRepository();
    await repo.create({ name: 'Maria', email: 'maria@example.com', passwordHash: await hasher.hash('senha-mock-1') });
    service = new CredentialsService(repo as never, hasher);
  });

  it('retorna o usuário com credenciais válidas', async () => {
    expect((await service.verify('maria@example.com', 'senha-mock-1'))?.name).toBe('Maria');
  });

  it('retorna null com senha errada', async () => {
    expect(await service.verify('maria@example.com', 'errada')).toBeNull();
  });

  it('retorna null para email inexistente', async () => {
    expect(await service.verify('nao@example.com', 'senha-mock-1')).toBeNull();
  });
});
