import { findBook, parseRef, resolveRef } from '../core/refs.js';
import type { Layout } from '../core/layout.js';

export interface CrossRefEdge {
  from: number;
  to: number;
  votes: number;
}

/**
 * Parsea `cross_references.txt` de OpenBible: `Gen.1.1<TAB>Col.1.16-Col.1.17<TAB>179`.
 * Los rangos se expanden a aristas por versículo para que el grafo sea uniforme.
 */
export function parseOpenBibleCrossRefs(content: string, layout: Layout): CrossRefEdge[] {
  const edges: CrossRefEdge[] = [];
  for (const line of content.split(/\r?\n/)) {
    const cols = line.split('\t');
    if (cols.length < 3 || cols[0] === 'From Verse') continue;
    const from = toSingleId(cols[0], layout);
    if (from === undefined) continue;
    const to = resolveOsisRange(cols[1], layout);
    if (!to) continue;
    const votes = Number(cols[2]) || 0;
    for (let id = to.start; id <= to.end; id++) edges.push({ from, to: id, votes });
  }
  return edges;
}

function toSingleId(osis: string, layout: Layout): number | undefined {
  const range = resolveOsisRange(osis, layout);
  return range?.start;
}

/** Convierte "Gen.1.1" o "Col.1.16-Col.1.17" en un rango de IDs. */
function resolveOsisRange(osis: string, layout: Layout): { start: number; end: number } | undefined {
  const [startPart, endPart] = osis.split('-');
  const start = parseOsisVerse(startPart, layout);
  if (!start) return undefined;
  if (!endPart) return { start, end: start };
  const end = parseOsisVerse(endPart, layout);
  return end ? { start, end: Math.max(start, end) } : undefined;
}

function parseOsisVerse(osis: string, layout: Layout): number | undefined {
  const [bookOsis, chapter, verse] = osis.split('.');
  const book = findBook(bookOsis);
  if (!book) return undefined;
  const ch = Number(chapter);
  const v = Number(verse);
  try {
    return resolveRef(parseRef(`${book.es} ${ch}:${v}`), layout).start;
  } catch {
    return undefined;
  }
}
