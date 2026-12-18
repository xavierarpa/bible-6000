import { BOOKS, type BookInfo } from './canon.js';
import type { Layout } from './layout.js';

export type { BookInfo };

/** Referencia tal como la escribe una persona; aún no resuelta contra el layout. */
export interface ParsedRef {
  book: BookInfo;
  chapter?: number;
  verse?: number;
  endChapter?: number;
  endVerse?: number;
}

/** Rango inclusivo de IDs de versículo. */
export interface IdRange {
  start: number;
  end: number;
}

export function normalizeName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[.\s]+/g, ' ')
    .trim();
}

const aliasIndex = new Map<string, BookInfo>();
for (const book of BOOKS) {
  for (const name of [book.es, book.en, book.osis, ...(book.aliases ?? [])]) {
    aliasIndex.set(normalizeName(name), book);
    aliasIndex.set(normalizeName(name).replace(/ /g, ''), book);
  }
}

export function findBook(name: string): BookInfo | undefined {
  return aliasIndex.get(normalizeName(name)) ?? aliasIndex.get(normalizeName(name).replace(/ /g, ''));
}

// "Juan 3:16-4:2", "1 Juan 3,16", "Gen.1.1-3", "Salmos 23", "Job"
const REF_PATTERN =
  /^(?<book>.+?)\s*(?:(?<chapter>\d+)(?:\s*[:.,]\s*(?<verse>\d+))?)?(?:\s*-\s*(?:(?<endChapter>\d+)\s*[:.,]\s*)?(?<endVerse>\d+))?$/;

/**
 * Parsea una referencia. Acepta español, inglés y abreviaturas OSIS.
 * Ejemplos: "Juan 3:16", "1 Corintios 13:4-7", "Gen.1.1", "Salmos 23", "Isaías 40:1-41:2".
 */
export function parseRef(input: string): ParsedRef {
  const match = REF_PATTERN.exec(input.trim());
  if (!match?.groups) throw new Error(`Referencia no reconocida: "${input}"`);
  const book = findBook(match.groups.book);
  if (!book) throw new Error(`Libro desconocido: "${match.groups.book}"`);

  const g = match.groups;
  const ref: ParsedRef = { book };
  if (g.chapter) ref.chapter = Number(g.chapter);
  if (g.verse) ref.verse = Number(g.verse);
  if (g.endChapter) ref.endChapter = Number(g.endChapter);
  if (g.endVerse) {
    // "Juan 3:16-18": el segundo número es versículo; "Juan 3-4" no tiene verse, es capítulo
    if (ref.verse === undefined) {
      ref.endChapter = Number(g.endVerse);
    } else {
      ref.endVerse = Number(g.endVerse);
    }
  }
  return ref;
}

/** Convierte una referencia parseada en un rango de IDs, validado contra el layout. */
export function resolveRef(ref: ParsedRef, layout: Layout): IdRange {
  const b = ref.book.index;
  if (ref.chapter === undefined) {
    const [start, end] = layout.bookRange(b);
    return { start, end };
  }
  if (ref.verse === undefined) {
    const endCh = ref.endChapter ?? ref.chapter;
    return { start: layout.chapterRange(b, ref.chapter)[0], end: layout.chapterRange(b, endCh)[1] };
  }
  const start = layout.id(b, ref.chapter, ref.verse);
  const endCh = ref.endChapter ?? ref.chapter;
  const endV = ref.endVerse ?? ref.verse;
  const end = layout.id(b, endCh, endV);
  if (end < start) throw new RangeError(`Rango invertido: ${formatRef(ref)}`);
  return { start, end };
}

/** Formato canónico en español: "Juan 3:16-18", "Génesis 1", "Salmos". */
export function formatRef(ref: ParsedRef): string {
  if (ref.chapter === undefined) return ref.book.es;
  if (ref.verse === undefined) {
    const end = ref.endChapter !== undefined ? `-${ref.endChapter}` : '';
    return `${ref.book.es} ${ref.chapter}${end}`;
  }
  let out = `${ref.book.es} ${ref.chapter}:${ref.verse}`;
  if (ref.endChapter !== undefined && ref.endChapter !== ref.chapter) {
    out += `-${ref.endChapter}:${ref.endVerse ?? ref.verse}`;
  } else if (ref.endVerse !== undefined && ref.endVerse !== ref.verse) {
    out += `-${ref.endVerse}`;
  }
  return out;
}
