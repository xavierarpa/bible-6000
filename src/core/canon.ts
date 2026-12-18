export type Testament = 'OT' | 'NT';

export interface BookInfo {
  /** 1..66, orden canónico */
  index: number;
  /** Identificador OSIS usado en OpenBible (p. ej. "Gen", "1Cor") */
  osis: string;
  /** Nombre en español */
  es: string;
  /** Nombre en inglés (BSB) */
  en: string;
  testament: Testament;
  /** Nombres adicionales aceptados al buscar el libro (p. ej. variantes de fuentes). */
  aliases?: string[];
}

export const BOOKS: readonly BookInfo[] = [
  { index: 1, osis: 'Gen', es: 'Génesis', en: 'Genesis', testament: 'OT' },
  { index: 2, osis: 'Exod', es: 'Éxodo', en: 'Exodus', testament: 'OT' },
  { index: 3, osis: 'Lev', es: 'Levítico', en: 'Leviticus', testament: 'OT' },
  { index: 4, osis: 'Num', es: 'Números', en: 'Numbers', testament: 'OT' },
  { index: 5, osis: 'Deut', es: 'Deuteronomio', en: 'Deuteronomy', testament: 'OT' },
  { index: 6, osis: 'Josh', es: 'Josué', en: 'Joshua', testament: 'OT' },
  { index: 7, osis: 'Judg', es: 'Jueces', en: 'Judges', testament: 'OT' },
  { index: 8, osis: 'Ruth', es: 'Rut', en: 'Ruth', testament: 'OT' },
  { index: 9, osis: '1Sam', es: '1 Samuel', en: '1 Samuel', testament: 'OT' },
  { index: 10, osis: '2Sam', es: '2 Samuel', en: '2 Samuel', testament: 'OT' },
  { index: 11, osis: '1Kgs', es: '1 Reyes', en: '1 Kings', testament: 'OT' },
  { index: 12, osis: '2Kgs', es: '2 Reyes', en: '2 Kings', testament: 'OT' },
  { index: 13, osis: '1Chr', es: '1 Crónicas', en: '1 Chronicles', testament: 'OT' },
  { index: 14, osis: '2Chr', es: '2 Crónicas', en: '2 Chronicles', testament: 'OT' },
  { index: 15, osis: 'Ezra', es: 'Esdras', en: 'Ezra', testament: 'OT' },
  { index: 16, osis: 'Neh', es: 'Nehemías', en: 'Nehemiah', testament: 'OT' },
  { index: 17, osis: 'Esth', es: 'Ester', en: 'Esther', testament: 'OT' },
  { index: 18, osis: 'Job', es: 'Job', en: 'Job', testament: 'OT' },
  { index: 19, osis: 'Ps', es: 'Salmos', en: 'Psalms', testament: 'OT', aliases: ['Psalm'] },
  { index: 20, osis: 'Prov', es: 'Proverbios', en: 'Proverbs', testament: 'OT' },
  { index: 21, osis: 'Eccl', es: 'Eclesiastés', en: 'Ecclesiastes', testament: 'OT' },
  { index: 22, osis: 'Song', es: 'Cantares', en: 'Song of Songs', testament: 'OT', aliases: ['Song of Solomon'] },
  { index: 23, osis: 'Isa', es: 'Isaías', en: 'Isaiah', testament: 'OT' },
  { index: 24, osis: 'Jer', es: 'Jeremías', en: 'Jeremiah', testament: 'OT' },
  { index: 25, osis: 'Lam', es: 'Lamentaciones', en: 'Lamentations', testament: 'OT' },
  { index: 26, osis: 'Ezek', es: 'Ezequiel', en: 'Ezekiel', testament: 'OT' },
  { index: 27, osis: 'Dan', es: 'Daniel', en: 'Daniel', testament: 'OT' },
  { index: 28, osis: 'Hos', es: 'Oseas', en: 'Hosea', testament: 'OT' },
  { index: 29, osis: 'Joel', es: 'Joel', en: 'Joel', testament: 'OT' },
  { index: 30, osis: 'Amos', es: 'Amós', en: 'Amos', testament: 'OT' },
  { index: 31, osis: 'Obad', es: 'Abdías', en: 'Obadiah', testament: 'OT' },
  { index: 32, osis: 'Jonah', es: 'Jonás', en: 'Jonah', testament: 'OT' },
  { index: 33, osis: 'Mic', es: 'Miqueas', en: 'Micah', testament: 'OT' },
  { index: 34, osis: 'Nah', es: 'Nahúm', en: 'Nahum', testament: 'OT' },
  { index: 35, osis: 'Hab', es: 'Habacuc', en: 'Habakkuk', testament: 'OT' },
  { index: 36, osis: 'Zeph', es: 'Sofonías', en: 'Zephaniah', testament: 'OT' },
  { index: 37, osis: 'Hag', es: 'Hageo', en: 'Haggai', testament: 'OT' },
  { index: 38, osis: 'Zech', es: 'Zacarías', en: 'Zechariah', testament: 'OT' },
  { index: 39, osis: 'Mal', es: 'Malaquías', en: 'Malachi', testament: 'OT' },
  { index: 40, osis: 'Matt', es: 'Mateo', en: 'Matthew', testament: 'NT' },
  { index: 41, osis: 'Mark', es: 'Marcos', en: 'Mark', testament: 'NT' },
  { index: 42, osis: 'Luke', es: 'Lucas', en: 'Luke', testament: 'NT' },
  { index: 43, osis: 'John', es: 'Juan', en: 'John', testament: 'NT' },
  { index: 44, osis: 'Acts', es: 'Hechos', en: 'Acts', testament: 'NT' },
  { index: 45, osis: 'Rom', es: 'Romanos', en: 'Romans', testament: 'NT' },
  { index: 46, osis: '1Cor', es: '1 Corintios', en: '1 Corinthians', testament: 'NT' },
  { index: 47, osis: '2Cor', es: '2 Corintios', en: '2 Corinthians', testament: 'NT' },
  { index: 48, osis: 'Gal', es: 'Gálatas', en: 'Galatians', testament: 'NT' },
  { index: 49, osis: 'Eph', es: 'Efesios', en: 'Ephesians', testament: 'NT' },
  { index: 50, osis: 'Phil', es: 'Filipenses', en: 'Philippians', testament: 'NT' },
  { index: 51, osis: 'Col', es: 'Colosenses', en: 'Colossians', testament: 'NT' },
  { index: 52, osis: '1Thess', es: '1 Tesalonicenses', en: '1 Thessalonians', testament: 'NT' },
  { index: 53, osis: '2Thess', es: '2 Tesalonicenses', en: '2 Thessalonians', testament: 'NT' },
  { index: 54, osis: '1Tim', es: '1 Timoteo', en: '1 Timothy', testament: 'NT' },
  { index: 55, osis: '2Tim', es: '2 Timoteo', en: '2 Timothy', testament: 'NT' },
  { index: 56, osis: 'Titus', es: 'Tito', en: 'Titus', testament: 'NT' },
  { index: 57, osis: 'Phlm', es: 'Filemón', en: 'Philemon', testament: 'NT' },
  { index: 58, osis: 'Heb', es: 'Hebreos', en: 'Hebrews', testament: 'NT' },
  { index: 59, osis: 'Jas', es: 'Santiago', en: 'James', testament: 'NT' },
  { index: 60, osis: '1Pet', es: '1 Pedro', en: '1 Peter', testament: 'NT' },
  { index: 61, osis: '2Pet', es: '2 Pedro', en: '2 Peter', testament: 'NT' },
  { index: 62, osis: '1John', es: '1 Juan', en: '1 John', testament: 'NT' },
  { index: 63, osis: '2John', es: '2 Juan', en: '2 John', testament: 'NT' },
  { index: 64, osis: '3John', es: '3 Juan', en: '3 John', testament: 'NT' },
  { index: 65, osis: 'Jude', es: 'Judas', en: 'Jude', testament: 'NT' },
  { index: 66, osis: 'Rev', es: 'Apocalipsis', en: 'Revelation', testament: 'NT' },
];

const byOsis = new Map(BOOKS.map((b) => [b.osis, b]));
const byEn = new Map(BOOKS.map((b) => [b.en, b]));

export function bookByOsis(osis: string): BookInfo | undefined {
  return byOsis.get(osis);
}

export function bookByEnglish(name: string): BookInfo | undefined {
  return byEn.get(name);
}
