import { UsersRepository } from '../users/users.repository.js';
import { JwtAuth } from './jwt-auth.provider.js';

describe('JwtAuth.validate', () => {
  const registry = { registerProvider: vi.fn() };
  const repo = new UsersRepository();
  const user = repo.create({ name: 'Maria', email: 'maria@example.com', passwordHash: 'x' });
  const provider = new JwtAuth(repo, registry as never);
  const validate = (claims: object) => (provider as never as { validate(c: object): unknown }).validate(claims);

  it('registra o provider', () => expect(registry.registerProvider).toHaveBeenCalled());
  it('resolve o usuário pelo sub', () => expect(validate({ sub: user.id })).toEqual(user));
  it('rejeita sub desconhecido ou ausente', () => {
    expect(validate({ sub: 'nope' })).toBeNull();
    expect(validate({})).toBeNull();
  });
});
