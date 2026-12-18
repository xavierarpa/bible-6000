import { describe, expect, it } from 'vitest';
import { expandPassage, validateProphecyFile } from '../src/prophecies.js';

// Dos capítulos de 3 y 2 versículos.
const counts = [3, 2];

describe('Profecías', () => {
  it('expande pasajes simples, rangos y rangos entre capítulos', () => {
    expect(expandPassage('1:2', counts)).toEqual([{ chapter: 1, verse: 2 }]);
    expect(expandPassage('1:2-3', counts)).toHaveLength(2);
    expect(expandPassage('1:3-2:2', counts)).toEqual([
      { chapter: 1, verse: 3 },
      { chapter: 2, verse: 1 },
      { chapter: 2, verse: 2 },
    ]);
  });

  it('rechaza pasajes fuera del canon o invertidos', () => {
    expect(() => expandPassage('2:3', counts)).toThrow();
    expect(() => expandPassage('1:3-1', counts)).toThrow();
  });

  it('valida id, estado, etiquetas y cumplimientos', () => {
    const canon = Array.from({ length: 66 }, () => counts);
    const ok = validateProphecyFile(
      { book: 'Gen', prophecies: [{ id: 'Gen-1-2', title: 't', summary: 's', passages: ['1:2-3'], status: 'cumplida', tags: ['pacto'], fulfillment: ['Exod 2:1'] }] },
      canon,
    );
    expect(ok).toEqual([]);
    const bad = validateProphecyFile(
      { book: 'Gen', prophecies: [{ id: 'Gen-9-9', title: 't', summary: 's', passages: ['1:2'], status: 'x' as never, tags: ['otra'], fulfillment: ['Foo 1:1'] }] },
      canon,
    );
    expect(bad).toHaveLength(4);
  });
});
