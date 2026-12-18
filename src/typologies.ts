import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { BOOKS } from './core/canon.js';
import { expandPassage } from './prophecies.js';

export const TYPOLOGY_TYPES = [
  'Cristo',
  'Iglesia',
  'Espíritu Santo',
  'Persona',
  'Institución',
  'Objeto',
  'Evento',
  'Lugar',
] as const;
export type TypologyType = (typeof TYPOLOGY_TYPES)[number];

export interface Typology {
  id: string;
  title: string;
  type: TypologyType;
  passages: string[];
  antitype: string;
  note?: string;
}

export interface TypologyExclusion {
  passages: string[];
  reason: string;
}

export interface TypologyFile {
  book: string;
  typologies: Typology[];
  excluded: TypologyExclusion[];
}

/** Errores de esquema y de referencias de un archivo de tipologías. Lista vacía = válido. */
export function validateTypologyFile(file: TypologyFile, canon: number[][]): string[] {
  const bookIndex = BOOKS.findIndex((b) => b.osis === file.book);
  if (bookIndex < 0) return [`Libro desconocido: ${file.book}`];
  const errors: string[] = [];
  const ids = new Set<string>();
  const checkPassages = (where: string, passages: unknown) => {
    if (!Array.isArray(passages) || passages.length === 0) {
      errors.push(`${where}: sin pasajes`);
      return;
    }
    for (const passage of passages) {
      try {
        expandPassage(String(passage), canon[bookIndex]);
      } catch (err) {
        errors.push(`${where}: ${(err as Error).message}`);
      }
    }
  };
  for (const t of file.typologies ?? []) {
    const where = t.id ?? '(sin id)';
    if (!t.id || !t.title || !t.antitype) errors.push(`${where}: faltan id, title o antitype`);
    if (ids.has(t.id)) errors.push(`${where}: id duplicado`);
    ids.add(t.id);
    if (!(TYPOLOGY_TYPES as readonly string[]).includes(t.type)) {
      errors.push(`${where}: tipo inválido "${t.type}"`);
    }
    checkPassages(where, t.passages);
  }
  (file.excluded ?? []).forEach((e, i) => {
    const where = `excluded[${i}]`;
    if (!e.reason) errors.push(`${where}: falta reason`);
    checkPassages(where, e.passages);
  });
  return errors;
}

export async function loadTypologies(dir: string): Promise<TypologyFile[]> {
  if (!existsSync(dir)) return [];
  const names = (await readdir(dir)).filter((f) => f.endsWith('.json'));
  const files = await Promise.all(
    names.map(async (f) => JSON.parse((await readFile(join(dir, f), 'utf8')).replace(/^\uFEFF/, '')) as TypologyFile),
  );
  const order = new Map(BOOKS.map((b, i) => [b.osis, i]));
  return files.sort((a, b) => (order.get(a.book) ?? 0) - (order.get(b.book) ?? 0));
}
