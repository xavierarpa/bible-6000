import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BOOKS, type BookInfo } from './core/canon.js';
import { Layout } from './core/layout.js';
import { decodeCrossRefs, type CrossRefData } from './core/graph.js';
import { parseRef, resolveRef } from './core/refs.js';
import { intersectSorted, postings, tokenize, unionSorted, type WordIndex } from './core/search.js';

export interface Verse {
  id: number;
  book: BookInfo;
  chapter: number;
  verse: number;
  /** Referencia en español, p. ej. "Juan 3:16". */
  ref: string;
  text: string;
  edition: string;
}

interface Edition {
  layout: Layout;
  texts: string[];
  index: WordIndex;
}

export class Bible {
  constructor(
    readonly layout: Layout,
    private readonly editions: Map<string, Edition>,
    private readonly xref: CrossRefData,
  ) {}

  /** Versículo por referencia, p. ej. "Juan 3:16" o "Gen.1.1". */
  verse(ref: string, edition = 'bsb'): Verse {
    return this.toVerse(resolveRef(parseRef(ref), this.edition(edition).layout).start, edition);
  }

  verseById(id: number, edition = 'bsb'): Verse {
    return this.toVerse(id, edition);
  }

  /** Todos los versículos de un capítulo (book y chapter numéricos). */
  chapter(book: number, chapter: number, edition = 'bsb'): Verse[] {
    const [first, last] = this.edition(edition).layout.chapterRange(book, chapter);
    const verses: Verse[] = [];
    for (let id = first; id <= last; id++) verses.push(this.toVerse(id, edition));
    return verses;
  }

  /** Estructura de la edición: cada libro con su número de versículos por capítulo. */
  structure(edition = 'bsb'): { book: BookInfo; verseCounts: number[] }[] {
    const { layout } = this.edition(edition);
    return BOOKS.map((book) => ({ book, verseCounts: layout.verseCounts[book.index - 1] }));
  }

  editionNames(): string[] {
    return [...this.editions.keys()];
  }

  /** Versículos que contienen todas las palabras (AND). Intersección de listas ordenadas. */
  search(query: string, edition = 'bsb'): Verse[] {
    const words = tokenize(query);
    if (words.length === 0) return [];
    const index = this.edition(edition).index;
    let ids = postings(index, words[0]);
    for (const w of words.slice(1)) ids = intersectSorted(ids, postings(index, w));
    return ids.map((id) => this.toVerse(id, edition));
  }

  /** Versículos que contienen cualquiera de las palabras (OR). */
  searchAny(query: string, edition = 'bsb'): Verse[] {
    const index = this.edition(edition).index;
    let ids: number[] = [];
    for (const w of tokenize(query)) ids = unionSorted(ids, postings(index, w));
    return ids.map((id) => this.toVerse(id, edition));
  }

  /** Enlaces directos: 'out' = lo que cita este versículo, 'in' = quién lo cita. */
  links(ref: string, direction: 'out' | 'in' = 'out', minVotes = 0, edition = 'bsb'): Verse[] {
    const id = this.idOf(ref);
    return this.neighbors(id, direction, minVotes)
      .map((n) => this.toEdition(n, edition))
      .filter((n): n is number => n !== undefined)
      .map((n) => this.toVerse(n, edition));
  }

  /** Recorrido en anchura por referencias cruzadas. Devuelve id -> distancia desde el inicio. */
  walk(ref: string, depth: number, minVotes = 0, direction: 'out' | 'in' = 'out'): Map<number, number> {
    const start = this.idOf(ref);
    const dist = new Map<number, number>([[start, 0]]);
    let frontier = [start];
    for (let d = 1; d <= depth && frontier.length > 0; d++) {
      const next: number[] = [];
      for (const id of frontier) {
        for (const n of this.neighbors(id, direction, minVotes)) {
          if (!dist.has(n)) {
            dist.set(n, d);
            next.push(n);
          }
        }
      }
      frontier = next;
    }
    return dist;
  }

  /** Enlaces con sus votos, ordenados de más a menos votados. */
  linkDetails(ref: string, direction: 'out' | 'in' = 'out', minVotes = 0, edition = 'bsb'): Array<{ verse: Verse; votes: number }> {
    const id = this.idOf(ref);
    const csr = direction === 'out' ? this.xref.out : this.xref.in;
    const result: Array<{ verse: Verse; votes: number }> = [];
    for (let i = csr.offsets[id - 1]; i < csr.offsets[id]; i++) {
      if (csr.votes[i] < minVotes) continue;
      const mapped = this.toEdition(csr.targets[i] + 1, edition);
      if (mapped === undefined) continue;
      result.push({ verse: this.toVerse(mapped, edition), votes: csr.votes[i] });
    }
    return result.sort((a, b) => b.votes - a.votes);
  }

  private bookMatrixCache = new Map<number, number[][]>();

  /** Nº de aristas entre libros: matriz[origen][destino], índices de libro 1..66. Se calcula una vez por umbral. */
  bookMatrix(minVotes = 0): number[][] {
    const cached = this.bookMatrixCache.get(minVotes);
    if (cached) return cached;
    const matrix = Array.from({ length: 67 }, () => new Array<number>(67).fill(0));
    const csr = this.xref.out;
    for (let s = 0; s < csr.offsets.length - 1; s++) {
      const from = this.layout.locate(s + 1).book;
      for (let i = csr.offsets[s]; i < csr.offsets[s + 1]; i++) {
        if (csr.votes[i] < minVotes) continue;
        const to = this.layout.locate(csr.targets[i] + 1).book;
        matrix[from][to]++;
      }
    }
    this.bookMatrixCache.set(minVotes, matrix);
    return matrix;
  }

  /** Camino más corto de `from` a `to` siguiendo referencias cruzadas (BFS). Devuelve refs o null si no hay camino. */
  shortestPath(from: string, to: string, minVotes = 0, direction: 'out' | 'in' = 'out', maxDepth = 6, edition = 'bsb'): Verse[] | null {
    const start = this.idOf(from);
    const goal = this.idOf(to);
    if (start === goal) return [this.toVerse(start, edition)];
    const parent = new Map<number, number>([[start, 0]]);
    let frontier = [start];
    for (let d = 1; d <= maxDepth && frontier.length > 0 && !parent.has(goal); d++) {
      const next: number[] = [];
      for (const id of frontier) {
        for (const n of this.neighbors(id, direction, minVotes)) {
          if (parent.has(n)) continue;
          parent.set(n, id);
          next.push(n);
        }
      }
      frontier = next;
    }
    if (!parent.has(goal)) return null;
    const ids: number[] = [];
    for (let cur = goal; cur !== 0; cur = parent.get(cur)!) ids.push(cur);
    return ids.reverse().map((id) => this.toVerse(id, edition));
  }

  private idOf(ref: string): number {
    return resolveRef(parseRef(ref), this.layout).start;
  }

  private neighbors(id: number, direction: 'out' | 'in', minVotes: number): number[] {
    const csr = direction === 'out' ? this.xref.out : this.xref.in;
    const from = csr.offsets[id - 1];
    const to = csr.offsets[id];
    const result: number[] = [];
    for (let i = from; i < to; i++) {
      if (csr.votes[i] >= minVotes) result.push(csr.targets[i] + 1);
    }
    return result;
  }

  private edition(name: string): Edition {
    const e = this.editions.get(name);
    if (!e) throw new Error(`Edición no cargada: ${name}`);
    return e;
  }

  /** Id del mismo versículo en otra edición, o undefined si ésta no lo tiene. */
  private toEdition(id: number, edition: string): number | undefined {
    const target = this.edition(edition).layout;
    const loc = this.layout.locate(id);
    const counts = target.verseCounts[loc.book - 1];
    if (loc.chapter > counts.length || loc.verse > counts[loc.chapter - 1]) return undefined;
    return target.id(loc.book, loc.chapter, loc.verse);
  }

  private toVerse(id: number, edition: string): Verse {
    const { texts, layout } = this.edition(edition);
    const loc = layout.locate(id);
    const book = BOOKS[loc.book - 1];
    return {
      id,
      book,
      chapter: loc.chapter,
      verse: loc.verse,
      ref: `${book.es} ${loc.chapter}:${loc.verse}`,
      text: texts[id - 1],
      edition,
    };
  }
}

/** Carga el canon, las referencias cruzadas y las ediciones indicadas desde data/generated.
 *  Una edición puede tener canon propio (canon.<name>.json); si no, usa el canon BSB. */
export async function loadBible(dataDir: string, editions: string[] = ['bsb']): Promise<Bible> {
  const canon = JSON.parse(await readFile(join(dataDir, 'canon.json'), 'utf8')) as { verseCounts: number[][] };
  const layout = new Layout(canon.verseCounts);
  const xref = decodeCrossRefs(await readFile(join(dataDir, 'xref.bin')));
  const loaded = new Map<string, Edition>();
  for (const name of editions) {
    const own = join(dataDir, `canon.${name}.json`);
    const editionLayout = existsSync(own)
      ? new Layout((JSON.parse(await readFile(own, 'utf8')) as { verseCounts: number[][] }).verseCounts)
      : layout;
    const texts = JSON.parse(await readFile(join(dataDir, 'text', `${name}.json`), 'utf8')) as string[];
    const index = JSON.parse(await readFile(join(dataDir, 'index', `${name}.json`), 'utf8')) as WordIndex;
    loaded.set(name, { layout: editionLayout, texts, index });
  }
  return new Bible(layout, loaded, xref);
}
