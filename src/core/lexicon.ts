import { Layout } from './layout.js';
import { normalizeWord } from './search.js';

export interface LexiconEntry {
  /** Clave normalizada (minúsculas, sin tildes). */
  w: string;
  /** Forma más frecuente en el texto, p. ej. "Agua" o "él". */
  f: string;
  /** Apariciones totales. */
  n: number;
  /** Versículos distintos que la contienen. */
  v: number;
  /** Apariciones por libro como pares [índice de libro (1-66), n]; solo libros con apariciones. */
  b: [number, number][];
}

export interface Lexicon {
  /** Versículos con texto (los vacíos no cuentan). */
  verses: number;
  /** Entradas ordenadas por apariciones (desc) y luego alfabéticamente. */
  words: LexiconEntry[];
}

interface Stats {
  total: number;
  verses: number;
  lastVerse: number;
  books: Map<number, number>;
  forms: Map<string, number>;
}

/** Cuenta, para cada palabra, sus apariciones, versículos y libros. `texts[i]` es el versículo con ID i+1. */
export function buildLexicon(texts: readonly string[], layout: Layout): Lexicon {
  const stats = new Map<string, Stats>();
  let verses = 0;

  texts.forEach((text, i) => {
    if (!text) return;
    verses++;
    const id = i + 1;
    const book = layout.locate(id).book;
    for (const form of text.normalize('NFC').toLowerCase().match(/\p{L}+/gu) ?? []) {
      const key = normalizeWord(form);
      let s = stats.get(key);
      if (!s) {
        s = { total: 0, verses: 0, lastVerse: 0, books: new Map(), forms: new Map() };
        stats.set(key, s);
      }
      s.total++;
      if (s.lastVerse !== id) {
        s.lastVerse = id;
        s.verses++;
      }
      s.books.set(book, (s.books.get(book) ?? 0) + 1);
      s.forms.set(form, (s.forms.get(form) ?? 0) + 1);
    }
  });

  const words: LexiconEntry[] = [...stats].map(([w, s]) => ({
    w,
    f: mostFrequent(s.forms),
    n: s.total,
    v: s.verses,
    b: [...s.books].sort((a, c) => a[0] - c[0]),
  }));
  words.sort((a, b) => b.n - a.n || (a.w < b.w ? -1 : a.w > b.w ? 1 : 0));
  return { verses, words };
}

function mostFrequent(counts: Map<string, number>): string {
  let best = '';
  let bestCount = -1;
  for (const [form, count] of counts) {
    if (count > bestCount) {
      best = form;
      bestCount = count;
    }
  }
  return best;
}
