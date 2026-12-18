import { describe, expect, it } from 'vitest';
import { BOOKS } from '../src/core/canon.js';
import { buildLexicon } from '../src/core/lexicon.js';
import { Layout } from '../src/core/layout.js';

// Génesis con 2 versículos y Éxodo con 1: IDs 1, 2 (Gen) y 3 (Exo).
const counts = BOOKS.map((_, i) => (i === 0 ? [2] : i === 1 ? [1] : []));
const layout = new Layout(counts);

describe('buildLexicon', () => {
  const lex = buildLexicon(['El agua y el agua.', 'Él vio el agua.', 'Agua fresca'], layout);

  it('cuenta apariciones, versículos y libros por palabra', () => {
    const agua = lex.words.find((w) => w.w === 'agua')!;
    expect(agua).toEqual({ w: 'agua', f: 'agua', n: 4, v: 3, b: [[1, 3], [2, 1]] });
  });

  it('agrupa las palabras sin tildes y muestra la forma más usada', () => {
    const el = lex.words.find((w) => w.w === 'el')!;
    expect(el.n).toBe(4);
    expect(el.f).toBe('el');
    expect(lex.words.some((w) => w.w === 'él')).toBe(false);
  });

  it('ordena por apariciones y luego alfabéticamente, y no cuenta versículos vacíos', () => {
    expect(lex.words.map((w) => w.w).slice(0, 2)).toEqual(['agua', 'el']);
    expect(buildLexicon(['', 'uno'], layout).verses).toBe(1);
  });
});
