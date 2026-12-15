import { FakeUsersRepository } from '../users/fake-users.repository.js';
import { JwtAuth } from './jwt-auth.provider.js';

describe('JwtAuth.validate', () => {
  const registry = { registerProvider: vi.fn() };
  const repo = new FakeUsersRepository();
  let user: { id: string };
  beforeAll(async () => {
    user = await repo.create({ name: 'Maria', email: 'maria@example.com', passwordHash: 'x' });
  });
  const provider = new JwtAuth(repo as never, registry as never);
  const validate = (claims: object) => (provider as never as { validate(c: object): unknown }).validate(claims);

  it('registra o provider', () => expect(registry.registerProvider).toHaveBeenCalled());
  it('resolve o usuário pelo sub', async () => expect(await validate({ sub: user.id })).toEqual(user));
  it('rejeita sub desconhecido ou ausente', async () => {
    expect(await validate({ sub: 'nope' })).toBeNull();
    expect(await validate({})).toBeNull();
  });
});
