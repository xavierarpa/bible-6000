/**
 * Profecías curadas: cada entrada es una profecía (una unidad de contexto), no un versículo.
 * Los datos viven en data/tags/prophecies/<OSIS>.json, con numeración BSB.
 */
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { BOOKS } from './core/canon.js';

export type ProphecyStatus = 'cumplida' | 'parcial' | 'en_curso' | 'puede_cumplirse' | 'no_cumplida' | 'dudosa' | 'evitada';
export const STATUSES: ProphecyStatus[] = ['cumplida', 'parcial', 'en_curso', 'puede_cumplirse', 'no_cumplida', 'dudosa', 'evitada'];

export const PROPHECY_TAGS = [
  'mesianica',
  'primera_venida',
  'segunda_venida',
  'ultimos_tiempos',
  'reino',
  'juicio_israel',
  'juicio_naciones',
  'exilio',
  'restauracion_israel',
  'pacto',
  'iglesia',
  'personal',
] as const;

export interface Prophecy {
  /** `<OSIS>-<capítulo>-<versículo>` del primer pasaje, p. ej. "Isa-7-14". */
  id: string;
  title: string;
  summary: string;
  /** Pasajes del mismo libro: "C:V", "C:V-V" o "C:V-C:V". */
  passages: string[];
  status: ProphecyStatus;
  tags: string[];
  /** Referencias donde se cumple, p. ej. "Matt 1:22-23" (OSIS + pasaje). */
  fulfillment?: string[];
  /** Justificación breve del estado cuando no es evidente. */
  note?: string;
}

export interface ProphecyFile {
  book: string;
  prophecies: Prophecy[];
}

export interface PassageRange {
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

const PASSAGE = /^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/;

export function parsePassage(text: string): PassageRange {
  const m = PASSAGE.exec(text.trim());
  if (!m) throw new Error(`Pasaje mal formado: "${text}"`);
  const startChapter = Number(m[1]);
  const startVerse = Number(m[2]);
  const endChapter = m[3] ? Number(m[3]) : startChapter;
  const endVerse = m[4] ? Number(m[4]) : startVerse;
  return { startChapter, startVerse, endChapter, endVerse };
}

/** Lista de (capítulo, versículo) de un pasaje, validada contra los conteos del libro. */
export function expandPassage(text: string, verseCounts: number[]): { chapter: number; verse: number }[] {
  const r = parsePassage(text);
  const valid = (c: number, v: number) => c >= 1 && c <= verseCounts.length && v >= 1 && v <= verseCounts[c - 1];
  if (!valid(r.startChapter, r.startVerse) || !valid(r.endChapter, r.endVerse)) {
    throw new Error(`Pasaje fuera del canon: "${text}"`);
  }
  if (r.endChapter < r.startChapter || (r.endChapter === r.startChapter && r.endVerse < r.startVerse)) {
    throw new Error(`Pasaje invertido: "${text}"`);
  }
  const out: { chapter: number; verse: number }[] = [];
  for (let c = r.startChapter; c <= r.endChapter; c++) {
    const from = c === r.startChapter ? r.startVerse : 1;
    const to = c === r.endChapter ? r.endVerse : verseCounts[c - 1];
    for (let v = from; v <= to; v++) out.push({ chapter: c, verse: v });
  }
  return out;
}

/** Errores de esquema y de referencias de un archivo de profecías. Lista vacía = válido. */
export function validateProphecyFile(file: ProphecyFile, canon: number[][]): string[] {
  const errors: string[] = [];
  const bookIndex = BOOKS.findIndex((b) => b.osis === file.book);
  if (bookIndex < 0) return [`Libro desconocido: ${file.book}`];
  const ids = new Set<string>();
  for (const p of file.prophecies ?? []) {
    const where = p.id ?? '(sin id)';
    if (!p.id || !p.title || !p.summary) errors.push(`${where}: faltan id, title o summary`);
    if (ids.has(p.id)) errors.push(`${where}: id duplicado`);
    ids.add(p.id);
    if (!STATUSES.includes(p.status)) errors.push(`${where}: estado inválido "${p.status}"`);
    for (const t of p.tags ?? []) {
      if (!(PROPHECY_TAGS as readonly string[]).includes(t)) errors.push(`${where}: etiqueta desconocida "${t}"`);
    }
    if (!Array.isArray(p.passages) || p.passages.length === 0) {
      errors.push(`${where}: sin pasajes`);
      continue;
    }
    for (const passage of p.passages) {
      try {
        expandPassage(passage, canon[bookIndex]);
      } catch (err) {
        errors.push(`${where}: ${(err as Error).message}`);
      }
    }
    try {
      const first = parsePassage(p.passages[0]);
      const expected = `${file.book}-${first.startChapter}-${first.startVerse}`;
      if (p.id !== expected) errors.push(`${where}: el id debería ser ${expected}`);
    } catch {
      /* ya reportado */
    }
    for (const ref of p.fulfillment ?? []) {
      const m = /^(\S+) (.+)$/.exec(ref);
      const target = m ? BOOKS.findIndex((b) => b.osis === m[1]) : -1;
      if (!m || target < 0) {
        errors.push(`${where}: cumplimiento mal formado "${ref}" (usa "OSIS C:V-V")`);
        continue;
      }
      try {
        expandPassage(m[2], canon[target]);
      } catch (err) {
        errors.push(`${where}: cumplimiento ${(err as Error).message}`);
      }
    }
  }
  return errors;
}

export async function loadProphecies(dir: string): Promise<ProphecyFile[]> {
  if (!existsSync(dir)) return [];
  const names = (await readdir(dir)).filter((f) => f.endsWith('.json'));
  const files = await Promise.all(
    names.map(async (f) => JSON.parse((await readFile(join(dir, f), 'utf8')).replace(/^\uFEFF/, '')) as ProphecyFile),
  );
  const order = new Map(BOOKS.map((b, i) => [b.osis, i]));
  return files.sort((a, b) => (order.get(a.book) ?? 0) - (order.get(b.book) ?? 0));
}
