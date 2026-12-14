import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import { CredentialsService } from './credentials.service.js';

describe('CredentialsService', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  let repo: UsersRepository;
  let service: CredentialsService;

  beforeEach(async () => {
    repo = new UsersRepository();
    repo.create({ name: 'Maria', email: 'maria@example.com', passwordHash: await hasher.hash('senha-mock-1') });
    service = new CredentialsService(repo, hasher);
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
