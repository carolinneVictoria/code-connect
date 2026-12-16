import { slugifyUsername } from './username.js';

describe('slugifyUsername', () => {
  it('remove acentos, espaços e caracteres inválidos', () => {
    expect(slugifyUsername('Maria da Conceição!')).toBe('maria.da.conceic');
  });

  it('usa fallback para nomes sem caracteres válidos', () => {
    expect(slugifyUsername('???')).toBe('user');
  });

  it('limita o tamanho e acrescenta sufixo em colisões', () => {
    expect(slugifyUsername('a'.repeat(40))).toHaveLength(16);
    expect(slugifyUsername('Maria Silva', 1)).toBe('maria.silva2');
  });
});
