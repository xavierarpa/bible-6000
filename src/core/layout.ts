export interface VerseRef {
  book: number;
  chapter: number;
  verse: number;
}

/**
 * Mapa entre (libro, capítulo, versículo) y un ID entero 1..N en orden canónico.
 * Los enteros hacen que comparar, recorrer rangos y guardar grafos sea barato.
 */
export class Layout {
  /** verseCounts[b-1][c-1] = número de versículos del capítulo c del libro b */
  readonly verseCounts: number[][];
  /** Primer ID de cada capítulo: chapterStart[b-1][c-1] */
  private readonly chapterStart: number[][];
  /** Por ID (índice 0 = ID 1): libro, capítulo y versículo */
  private readonly locations: Uint16Array[];
  readonly total: number;

  constructor(verseCounts: number[][]) {
    if (verseCounts.length !== 66) throw new Error(`Se esperaban 66 libros, hay ${verseCounts.length}`);
    this.verseCounts = verseCounts;
    this.chapterStart = [];
    let next = 1;
    for (const chapters of verseCounts) {
      const starts: number[] = [];
      for (const n of chapters) {
        starts.push(next);
        next += n;
      }
      this.chapterStart.push(starts);
    }
    this.total = next - 1;
    this.locations = [new Uint16Array(this.total + 1), new Uint16Array(this.total + 1), new Uint16Array(this.total + 1)];
    verseCounts.forEach((chapters, b) => {
      chapters.forEach((n, c) => {
        for (let v = 1; v <= n; v++) {
          const id = this.chapterStart[b][c] + v - 1;
          this.locations[0][id] = b + 1;
          this.locations[1][id] = c + 1;
          this.locations[2][id] = v;
        }
      });
    });
  }

  id(book: number, chapter: number, verse: number): number {
    const chapters = this.chapterStart[book - 1];
    if (!chapters || chapter < 1 || chapter > chapters.length) throw new RangeError(`Capítulo inválido: ${book}:${chapter}`);
    if (verse < 1 || verse > this.verseCounts[book - 1][chapter - 1]) {
      throw new RangeError(`Versículo inválido: ${book}:${chapter}:${verse}`);
    }
    return chapters[chapter - 1] + verse - 1;
  }

  locate(id: number): VerseRef {
    this.assertId(id);
    return { book: this.locations[0][id], chapter: this.locations[1][id], verse: this.locations[2][id] };
  }

  /** Rango inclusivo [first, last] de todo un libro */
  bookRange(book: number): [number, number] {
    const chapters = this.verseCounts[book - 1];
    return [this.chapterStart[book - 1][0], this.chapterStart[book - 1][chapters.length - 1] + chapters[chapters.length - 1] - 1];
  }

  /** Rango inclusivo [first, last] de un capítulo */
  chapterRange(book: number, chapter: number): [number, number] {
    const first = this.id(book, chapter, 1);
    return [first, first + this.verseCounts[book - 1][chapter - 1] - 1];
  }

  chapterCount(book: number): number {
    return this.verseCounts[book - 1].length;
  }

  private assertId(id: number): void {
    if (!Number.isInteger(id) || id < 1 || id > this.total) throw new RangeError(`ID de versículo fuera de rango: ${id}`);
  }
}

