import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadBible } from '../src/bible.js';

const dataDir = join(process.cwd(), 'data', 'generated');
const bible = await loadBible(dataDir);

describe('Bible data', () => {
  it('tiene los 31.102 versículos del canon', () => {
    expect(bible.layout.total).toBe(31102);
  });

  it('resuelve referencias en español e inglés al mismo versículo', () => {
    expect(bible.verse('Juan 3:16').ref).toBe('Juan 3:16');
    expect(bible.verse('John 3:16').id).toBe(bible.verse('Juan 3:16').id);
    expect(bible.verse('Juan 3:16').text).toContain('God so loved the world');
  });

  it('busca palabras de forma insensible a mayúsculas, con AND', () => {
    const hits = bible.search('Beginning God');
    expect(hits.some((v) => v.ref === 'Génesis 1:1')).toBe(true);
    expect(hits.every((v) => /beginning/i.test(v.text) && /god/i.test(v.text))).toBe(true);
  });

  it('recorre referencias cruzadas en ambas direcciones', () => {
    const out = bible.links('Génesis 1:1', 'out', 100).map((v) => v.ref);
    expect(out.length).toBeGreaterThan(0);
    const back = bible.links('Juan 1:1', 'in', 100);
    expect(back.length).toBeGreaterThan(0);
    const dist = bible.walk('Génesis 1:1', 2, 100);
    expect(dist.get(bible.verse('Génesis 1:1').id)).toBe(0);
  });

  it('lee un capítulo completo en orden, con el número de versículos del canon', () => {
    const verses = bible.chapter(43, 3, 'bsb');
    expect(verses.length).toBe(bible.structure('bsb')[42].verseCounts[2]);
    expect(verses[0].ref).toBe('Juan 3:1');
    expect(verses.map((v) => v.verse)).toEqual(verses.map((_, i) => i + 1));
  });
});
