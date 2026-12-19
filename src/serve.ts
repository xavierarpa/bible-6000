import { createServer, type ServerResponse } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { loadBible, type Bible } from './bible.js';
import { BOOKS } from './core/canon.js';
import { expandPassage, loadProphecies } from './prophecies.js';
import { loadTypologies } from './typologies.js';

const ROOT = process.env.BIBLE_ROOT ?? process.cwd();
const DATA = join(ROOT, 'data', 'generated');
const WEB = join(ROOT, 'web');
const PORT = Number(process.env.PORT ?? 3000);
const HOST = '127.0.0.1';

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const PROPHECY_DIR = join(ROOT, 'data', 'tags', 'prophecies');
const TYPOLOGY_DIR = join(ROOT, 'data', 'tags', 'typologies');

const editions = ['bsb', ...['rv1909'].filter((e) => existsSync(join(DATA, 'text', `${e}.json`)))];

/** Huella de los datos: suma de mtimes de data/generated. Cambia cuando se regenera cualquier archivo. */
async function dataStamp(): Promise<string> {
  const files = await readdir(DATA, { recursive: true });
  const times = await Promise.all(files.map((f) => stat(join(DATA, f)).then((s) => s.mtimeMs, () => 0)));
  return times.join('|');
}

let bible: Bible | undefined;
let loadedStamp = '';

/** Devuelve el índice cargado y lo recarga si los archivos de datos han cambiado desde la última carga. */
async function currentBible(): Promise<Bible> {
  const stamp = await dataStamp();
  if (bible && stamp === loadedStamp) return bible;
  try {
    bible = await loadBible(DATA, editions);
    loadedStamp = stamp;
    console.log(`Datos recargados (${new Date().toLocaleTimeString()})`);
  } catch (err) {
    // Puede leerse a mitad de una regeneración; se mantiene la versión anterior hasta la siguiente petición.
    if (!bible) throw err;
    console.warn('No se pudo recargar los datos, se sigue con la versión anterior:', (err as Error).message);
  }
  return bible;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const lexiconCache = new Map<string, { mtimeMs: number; body: string }>();

/** Léxico de una edición como JSON, releído solo si el archivo cambió (es grande). */
async function lexiconBody(ed: string): Promise<string> {
  const path = join(DATA, 'words', `${ed}.json`);
  const { mtimeMs } = await stat(path);
  const cached = lexiconCache.get(ed);
  if (cached?.mtimeMs === mtimeMs) return cached.body;
  const body = await readFile(path, 'utf8');
  lexiconCache.set(ed, { mtimeMs, body });
  return body;
}

const TRANSLATABLE = ['title', 'summary', 'antitype', 'note'] as const;

/**
 * Traducciones al inglés de un libro (data/tags/<kind>/en/<OSIS>.json), indexadas por id.
 * Si no existen, se devuelve un mapa vacío y se sirve el texto en español.
 */
async function englishFor(dir: string, osis: string): Promise<Map<string, Record<string, string>>> {
  const map = new Map<string, Record<string, string>>();
  try {
    const file = JSON.parse(await readFile(join(dir, 'en', `${osis}.json`), 'utf8')) as { items?: Record<string, Record<string, string>> };
    for (const [id, fields] of Object.entries(file.items ?? {})) map.set(id, fields);
  } catch {
    // Sin traducción para este libro.
  }
  return map;
}

function applyEnglish<T extends { id: string }>(item: T, en: Map<string, Record<string, string>>): T {
  const fields = en.get(item.id);
  if (!fields) return item;
  const out: Record<string, unknown> = { ...item };
  for (const key of TRANSLATABLE) if (fields[key] && key in item) out[key] = fields[key];
  return out as T;
}

function parseNumber(value: string | null): number {
  return value !== null && /^\d+$/.test(value) ? Number(value) : NaN;
}

async function handleApi(path: string, params: URLSearchParams, res: ServerResponse): Promise<void> {
  const ed = params.get('ed') ?? editions[editions.length - 1];
  if (!editions.includes(ed)) return sendJson(res, 400, { error: `Edición desconocida: ${ed}` });

  if (path === '/api/editions') {
    return sendJson(res, 200, { editions });
  }

  if (path === '/api/lexicon') {
    const body = await lexiconBody(ed);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(body);
    return;
  }

  const bible = await currentBible();

  if (path === '/api/word') {
    const word = params.get('w') ?? '';
    const verses = bible.search(word, ed);
    return sendJson(res, 200, {
      word,
      edition: ed,
      verses: verses.map((v) => ({ ref: v.ref, book: v.book.index, chapter: v.chapter, verse: v.verse, text: v.text })),
    });
  }

  if (path === '/api/xrefs') {
    const ref = params.get('ref') ?? '';
    const direction = params.get('dir') === 'in' ? 'in' : 'out';
    const minVotes = Number(params.get('minVotes') ?? 1);
    if (!Number.isFinite(minVotes) || minVotes < 0) {
      return sendJson(res, 400, { error: 'minVotes debe ser un número >= 0' });
    }
    try {
      const links = bible.linkDetails(ref, direction, minVotes, ed).map(({ verse, votes }) => ({
        ref: verse.ref,
        book: verse.book.index,
        chapter: verse.chapter,
        verse: verse.verse,
        text: verse.text,
        votes,
      }));
      return sendJson(res, 200, { ref, direction, minVotes, edition: ed, links });
    } catch (err) {
      return sendJson(res, 400, { error: (err as Error).message });
    }
  }

  if (path === '/api/xrefs/path') {
    const from = params.get('from') ?? '';
    const to = params.get('to') ?? '';
    const minVotes = Number(params.get('minVotes') ?? 1);
    const maxDepth = Math.min(Number(params.get('depth') ?? 6), 10);
    if (!Number.isFinite(minVotes) || minVotes < 0) {
      return sendJson(res, 400, { error: 'minVotes debe ser un número >= 0' });
    }
    try {
      const steps = bible.shortestPath(from, to, minVotes, 'out', maxDepth, ed);
      return sendJson(res, 200, {
        from,
        to,
        minVotes,
        edition: ed,
        path: steps && steps.map((v) => ({ ref: v.ref, book: v.book.index, chapter: v.chapter, verse: v.verse, text: v.text })),
      });
    } catch (err) {
      return sendJson(res, 400, { error: (err as Error).message });
    }
  }

  if (path === '/api/xrefs/matrix') {
    const minVotes = Number(params.get('minVotes') ?? 0);
    if (!Number.isFinite(minVotes) || minVotes < 0) {
      return sendJson(res, 400, { error: 'minVotes debe ser un número >= 0' });
    }
    // La matriz usa la numeración canónica de libros (BSB), no depende de la edición.
    return sendJson(res, 200, { minVotes, matrix: bible.bookMatrix(minVotes) });
  }

  if (path === '/api/books') {
    const books = bible.structure(ed).map(({ book, verseCounts }) => ({
      index: book.index,
      osis: book.osis,
      name: book.es,
      testament: book.testament,
      chapters: verseCounts.length,
      verseCounts,
    }));
    return sendJson(res, 200, { edition: ed, books });
  }

  if (path === '/api/chapter') {
    const book = parseNumber(params.get('book'));
    const chapter = parseNumber(params.get('ch'));
    if (!Number.isInteger(book) || !Number.isInteger(chapter)) {
      return sendJson(res, 400, { error: 'Parámetros book y ch deben ser enteros' });
    }
    try {
      const verses = bible.chapter(book, chapter, ed);
      const first = verses[0];
      const structure = bible.structure(ed)[book - 1];
      const chapterCount = structure.verseCounts.length;
      const minVotes = Number(params.get('minVotes') ?? 1);
      if (!Number.isFinite(minVotes) || minVotes < 0) {
        return sendJson(res, 400, { error: 'minVotes debe ser un número >= 0' });
      }
      const refCount = (verse: number) => {
        const ref = `${BOOKS[book - 1].osis}.${chapter}.${verse}`;
        return bible.linkDetails(ref, 'out', minVotes, ed).length + bible.linkDetails(ref, 'in', minVotes, ed).length;
      };
      // Con with=<edición> cada versículo trae su equivalente en esa edición en `parallel`.
      const compare = params.get('with');
      const compareMap = compare && compare !== ed && editions.includes(compare)
        ? new Map(bible.chapter(book, chapter, compare).map((v) => [v.verse, v.text]))
        : null;
      return sendJson(res, 200, {
        edition: ed,
        book: { index: book, name: first.book.es, chapters: chapterCount },
        chapter,
        verses: verses.map((v) => {
          const item: { verse: number; text: string; refCount: number; parallel?: string } = { verse: v.verse, text: v.text, refCount: refCount(v.verse) };
          if (compareMap) {
            item.parallel = compareMap.get(v.verse) ?? '';
          }
          return item;
        }),
      });
    } catch {
      return sendJson(res, 404, { error: 'Capítulo no existe en esta edición' });
    }
  }

  if (path === '/api/prophecy') {
    const files = await loadProphecies(PROPHECY_DIR);
    const canon = bible.structure('bsb');
    const booksPending = files
      .filter((f) => f.prophecies.length > 0)
      .map(async (f) => {
        const info = BOOKS.find((b) => b.osis === f.book)!;
        const counts = canon[info.index - 1].verseCounts;
        const en = params.get('lang') === 'en' ? await englishFor(PROPHECY_DIR, info.osis) : new Map();
        return {
          osis: info.osis,
          index: info.index,
          name: info.es,
          testament: info.testament,
          prophecies: f.prophecies.map((p) => ({
            ...applyEnglish(p, en),
            verseCount: p.passages.reduce((n, s) => n + expandPassage(s, counts).length, 0),
          })),
        };
      });
    const books = await Promise.all(booksPending);
    const total = books.reduce((n, b) => n + b.prophecies.length, 0);
    return sendJson(res, 200, { total, bookCount: BOOKS.length, curatedBooks: files.length, books });
  }

  if (path === '/api/typology') {
    const files = await loadTypologies(TYPOLOGY_DIR);
    const canon = bible.structure('bsb');
    const booksPending = files.map(async (f) => {
      const info = BOOKS.find((b) => b.osis === f.book)!;
      const counts = canon[info.index - 1].verseCounts;
      const verses = (passages: string[]) => passages.reduce((n, s) => n + expandPassage(s, counts).length, 0);
      const en = params.get('lang') === 'en' ? await englishFor(TYPOLOGY_DIR, info.osis) : new Map();
      return {
        osis: info.osis,
        index: info.index,
        name: info.es,
        testament: info.testament,
        typologies: f.typologies.map((t) => ({ ...applyEnglish(t, en), verseCount: verses(t.passages) })),
        excluded: f.excluded,
      };
    });
    const books = await Promise.all(booksPending);
    const total = books.reduce((n, b) => n + b.typologies.length, 0);
    return sendJson(res, 200, { total, curatedBooks: files.length, books });
  }

  // Versículos de uno o varios pasajes (numeración BSB) en la edición pedida.
  if (path === '/api/passage') {
    const info = BOOKS.find((b) => b.osis === params.get('book'));
    const passages = (params.get('passages') ?? '').split(',').filter(Boolean);
    if (!info || passages.length === 0) return sendJson(res, 400, { error: 'Parámetros book (OSIS) y passages requeridos' });
    const counts = bible.structure('bsb')[info.index - 1].verseCounts;
    const cache = new Map<number, Map<number, string>>();
    const chapterText = (c: number) => {
      if (!cache.has(c)) cache.set(c, new Map(bible.chapter(info.index, c, ed).map((v) => [v.verse, v.text])));
      return cache.get(c)!;
    };
    try {
      const groups = passages.map((passage) => ({
        passage,
        verses: expandPassage(passage, counts).map(({ chapter, verse }) => ({
          chapter,
          verse,
          label: `${chapter}:${verse}`,
          text: chapterText(chapter).get(verse) ?? '',
        })),
      }));
      return sendJson(res, 200, { edition: ed, book: { index: info.index, osis: info.osis, name: info.es }, groups });
    } catch (err) {
      return sendJson(res, 400, { error: (err as Error).message });
    }
  }

  return sendJson(res, 404, { error: 'Ruta no encontrada' });
}

async function handleStatic(path: string, res: ServerResponse): Promise<void> {
  const relative = path === '/' ? 'index.html' : path.slice(1);
  const file = normalize(join(WEB, relative));
  const type = CONTENT_TYPES[extname(file)];
  if (!file.startsWith(WEB + sep) || !type) {
    res.writeHead(404).end('No encontrado');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': type });
    res.end(body);
  } catch {
    res.writeHead(404).end('No encontrado');
  }
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://${HOST}`);
  if (req.method !== 'GET') {
    res.writeHead(405).end();
    return;
  }
  if (url.pathname.startsWith('/api/')) {
    void handleApi(url.pathname, url.searchParams, res).catch((err) => {
      console.error(err);
      sendJson(res, 500, { error: 'Error interno al leer los datos' });
    });
    return;
  }
  void handleStatic(url.pathname, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Lector en http://${HOST}:${PORT}/read.html (ediciones: ${editions.join(', ')})`);
});
