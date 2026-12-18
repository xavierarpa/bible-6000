/**
 * Códigos USFM de los 66 libros en orden canónico (el índice + 1 es BookInfo.index).
 */
export const USFM_BOOK_CODES = [
  'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH',
  'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS',
  'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL',
  'MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH',
  '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV',
];

export interface UsfmVerse {
  /** Código USFM del libro, p. ej. "GEN" */
  code: string;
  chapter: number;
  verse: number;
  text: string;
}

/** Marcadores de encabezado o título que no forman parte del texto del versículo. */
const HEADING_MARKERS = /^\\(s\d?|ms\d?|mr|r|d|sp|cl|h|toc\d|mt\d?|imt\d?|ip|id)\b/;

/**
 * Limpia el contenido de un versículo USFM: quita notas al pie y referencias cruzadas,
 * conserva el texto de los marcadores \w (palabra con Strong) y elimina el resto de marcadores.
 */
export function cleanUsfmText(raw: string): string {
  return raw
    .replace(/\\f\s.*?\\f\*/gs, '')
    .replace(/\\x\s.*?\\x\*/gs, '')
    .replace(/\\w\s+([^|\\]*)(?:\|[^\\]*)?\\w\*/g, '$1')
    .replace(/\\\+?[a-z]+\d?\*?\s?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parser de texto USFM de un libro (un archivo). Une las líneas de poesía y párrafo
 * que pertenecen al mismo versículo y omite encabezados.
 */
export function parseUsfm(content: string): UsfmVerse[] {
  const out: UsfmVerse[] = [];
  let code = '';
  let chapter = 0;
  let current: UsfmVerse | null = null;
  const flush = () => {
    if (current) out.push({ ...current, text: cleanUsfmText(current.text) });
    current = null;
  };

  for (const line of content.split(/\r?\n/)) {
    const idMatch = /^\\id\s+(\S+)/.exec(line);
    if (idMatch) {
      code = idMatch[1].toUpperCase();
      continue;
    }
    const chapterMatch = /^\\c\s+(\d+)/.exec(line);
    if (chapterMatch) {
      flush();
      chapter = Number(chapterMatch[1]);
      continue;
    }
    const verseMatch = /^\\v\s+(\d+)\s?(.*)$/.exec(line);
    if (verseMatch) {
      flush();
      current = { code, chapter, verse: Number(verseMatch[1]), text: verseMatch[2] };
      continue;
    }
    if (HEADING_MARKERS.test(line) || !current) continue;
    // Línea de continuación (\p, \q1, \li, ...): se une al versículo en curso.
    current.text += ' ' + line;
  }
  flush();
  return out;
}
