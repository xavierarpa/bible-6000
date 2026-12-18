import { describe, expect, it } from 'vitest';
import { validateTypologyFile, type TypologyFile } from '../src/typologies.js';

// Conteos mínimos: Ruth con 4 capítulos (1:22, 2:23, 3:18, 4:22).
const canon = [[], [], [], [], [], [], [], [22, 23, 18, 22]];
const base = (over: Partial<TypologyFile> = {}): TypologyFile => ({
  book: 'Ruth',
  typologies: [
    {
      id: 'ruth-boaz',
      title: 'Boaz, pariente redentor',
      type: 'Cristo',
      passages: ['4:9-10'],
      antitype: 'Cristo, nuestro redentor',
    },
  ],
  excluded: [{ passages: ['1:1-5'], reason: 'Narrativa histórica' }],
  ...over,
});

describe('validateTypologyFile', () => {
  it('acepta un archivo válido', () => {
    expect(validateTypologyFile(base(), canon)).toEqual([]);
  });

  it('rechaza un pasaje fuera del canon y un tipo desconocido', () => {
    const file = base({
      typologies: [
        { id: 'x', title: 'X', type: 'Cristo', passages: ['4:99'], antitype: 'Y' },
        { id: 'z', title: 'Z', type: 'Otro' as never, passages: ['4:9'], antitype: 'Y' },
      ],
    });
    const errors = validateTypologyFile(file, canon);
    expect(errors.some((e) => e.includes('fuera del canon'))).toBe(true);
    expect(errors.some((e) => e.includes('tipo inválido'))).toBe(true);
  });
});
