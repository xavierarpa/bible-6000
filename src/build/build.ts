import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BOOKS } from '../core/canon.js';
import { Layout } from '../core/layout.js';
import { buildCrossRefs, encodeCrossRefs } from '../core/graph.js';
import { buildWordIndex } from '../core/search.js';
import { buildLexicon } from '../core/lexicon.js';
import { parseVerseLines } from '../sources/verse-lines.js';
import { parseOpenBibleCrossRefs } from '../sources/openbible.js';
import { USFM_BOOK_CODES, parseUsfm } from '../sources/usfm.js';

const ROOT = process.cwd();
const RAW = join(ROOT, 'data', 'raw');
const OUT = join(ROOT, 'data', 'generated');

async function main(): Promise<void> {
  const bsbLines = parseVerseLines(await readFile(join(RAW, 'bsb.txt'), 'utf8'));

  // Las dimensiones del canon salen del texto de referencia (BSB): capítulos y versículos por capítulo.
  const counts = BOOKS.map(() => [] as number[]);
  for (const { book, chapter, verse } of bsbLines) {
    const chapters = counts[book.index - 1];
    chapters[chapter - 1] = Math.max(chapters[chapter - 1] ?? 0, verse);
  }
  const verseCounts = counts.map((chapters) => Array.from(chapters, (n) => n ?? 0));
  const layout = new Layout(verseCounts);
  console.log(`Canon: ${layout.total} versículos`);

  await mkdir(join(OUT, 'text'), { recursive: true });
  await mkdir(join(OUT, 'index'), { recursive: true });

  await writeFile(join(OUT, 'canon.json'), JSON.stringify({ books: BOOKS, verseCounts }));

  const bsbTexts = textsById(bsbLines, layout);
  await writeFile(join(OUT, 'text', 'bsb.json'), JSON.stringify(bsbTexts));
  await writeFile(join(OUT, 'index', 'bsb.json'), JSON.stringify(buildWordIndex(bsbTexts)));
  await writeLexicon('bsb', bsbTexts, layout);
  console.log(`Texto BSB: ${bsbLines.length} versículos`);

  await buildRv1909();

  const xrefRaw = await readFile(join(RAW, 'openbible', 'cross_references.txt'), 'utf8');
  const edges = parseOpenBibleCrossRefs(xrefRaw, layout);
  const xref = buildCrossRefs(layout.total, edges);
  await writeFile(join(OUT, 'xref.bin'), encodeCrossRefs(xref));
  console.log(`Referencias cruzadas: ${edges.length} aristas por versículo`);
}

/**
 * Reina-Valera 1909 (dominio público) sale de los USFM de eBible.org (spaRV1909) en data/raw/rv1909.
 * Usa su propio canon (writeOwnCanonEdition) porque su conteo de versículos se deriva de sus archivos.
 */
async function buildRv1909(): Promise<void> {
  const dir = join(RAW, 'rv1909');
  if (!existsSync(dir)) {
    console.log('RV1909: no encontrado, se omite (descomprime spaRV1909_usfm.zip en data/raw/rv1909)');
    return;
  }
  const files = (await readdir(dir)).filter((f) => f.endsWith('.usfm')).sort();
  const verses: OwnCanonVerse[] = [];
  for (const file of files) {
    for (const v of parseUsfm(await readFile(join(dir, file), 'utf8'))) {
      const bookIndex = USFM_BOOK_CODES.indexOf(v.code) + 1;
      if (bookIndex === 0) throw new Error(`Libro USFM desconocido: ${v.code}`);
      verses.push({ bookIndex, chapter: v.chapter, verse: v.verse, text: v.text });
    }
  }
  await writeOwnCanonEdition('rv1909', verses);
}

interface OwnCanonVerse {
  bookIndex: number;
  chapter: number;
  verse: number;
  text: string;
}

/**
 * Escribe una edición con su propio canon (versículos por capítulo derivados de sus datos).
 * Los versículos ausentes quedan como ''.
 */
async function writeOwnCanonEdition(name: string, verses: OwnCanonVerse[]): Promise<void> {
  const counts = BOOKS.map(() => [] as number[]);
  for (const v of verses) {
    const chapters = counts[v.bookIndex - 1];
    chapters[v.chapter - 1] = Math.max(chapters[v.chapter - 1] ?? 0, v.verse);
  }
  const verseCounts = counts.map((chapters) => Array.from(chapters, (n) => n ?? 0));
  const layout = new Layout(verseCounts);
  const texts = new Array<string>(layout.total).fill('');
  for (const v of verses) {
    texts[layout.id(v.bookIndex, v.chapter, v.verse) - 1] = v.text;
  }
  await writeFile(join(OUT, `canon.${name}.json`), JSON.stringify({ books: BOOKS, verseCounts }));
  await writeFile(join(OUT, 'text', `${name}.json`), JSON.stringify(texts));
  await writeFile(join(OUT, 'index', `${name}.json`), JSON.stringify(buildWordIndex(texts)));
  await writeLexicon(name, texts, layout);
  console.log(`${name}: ${layout.total} versículos (canon propio)`);
}

/** Léxico de palabras (apariciones, versículos y libros) para la página de búsqueda de palabras. */
async function writeLexicon(name: string, texts: string[], layout: Layout): Promise<void> {
  await mkdir(join(OUT, 'words'), { recursive: true });
  const lexicon = buildLexicon(texts, layout);
  await writeFile(join(OUT, 'words', `${name}.json`), JSON.stringify(lexicon));
  console.log(`${name}: ${lexicon.words.length} palabras distintas`);
}


function textsById(lines: ReturnType<typeof parseVerseLines>, layout: Layout): string[] {
  const texts = new Array<string>(layout.total);
  for (const { book, chapter, verse, text } of lines) {
    texts[layout.id(book.index, chapter, verse) - 1] = text;
  }
  const missing = texts.findIndex((t) => t === undefined);
  if (missing !== -1) throw new Error(`Falta el versículo con ID ${missing + 1}`);
  return texts;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
