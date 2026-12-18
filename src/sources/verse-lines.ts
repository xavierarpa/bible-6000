import { findBook } from '../core/refs.js';
import type { BookInfo } from '../core/canon.js';

export interface VerseLine {
  book: BookInfo;
  chapter: number;
  verse: number;
  text: string;
}

/**
 * Parser genérico para textos "verso por línea": `Libro C:V<TAB>texto`.
 * Acepta nombres en español o inglés. Ignora líneas que no tienen esa forma.
 */
export function parseVerseLines(content: string): VerseLine[] {
  const out: VerseLine[] = [];
  const pattern = /^(.+?)\s+(\d+):(\d+)\t(.*)$/;
  for (const raw of content.split(/\r?\n/)) {
    const m = pattern.exec(raw);
    if (!m) continue;
    const book = findBook(m[1]);
    if (!book) continue;
    out.push({ book, chapter: Number(m[2]), verse: Number(m[3]), text: m[4].trim() });
  }
  return out;
}
