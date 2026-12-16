import { normalizeTags } from './tags.js';

describe('normalizeTags', () => {
  it('aceita CSV, array e vazio; normaliza e remove duplicatas', () => {
    expect(normalizeTags(' React, css ,REACT,')).toEqual(['react', 'css']);
    expect(normalizeTags(['A', 'a', 'b'])).toEqual(['a', 'b']);
    expect(normalizeTags(undefined)).toEqual([]);
  });
});
