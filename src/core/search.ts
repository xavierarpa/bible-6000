/** Índice invertido: palabra normalizada -> IDs de versículo (1-based, ordenados). */
export type WordIndex = Record<string, number[]>;

/** Minúsculas y sin tildes: "Agua" y "agua" caen en la misma clave. */
export function normalizeWord(word: string): string {
  return word
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

export function tokenize(text: string): string[] {
  return normalizeWord(text).match(/\p{L}+/gu) ?? [];
}

export function buildWordIndex(texts: readonly string[]): WordIndex {
  const index: WordIndex = Object.create(null);
  texts.forEach((text, i) => {
    const id = i + 1;
    for (const token of new Set(tokenize(text))) {
      const list = index[token] ?? (index[token] = []);
      list.push(id);
    }
  });
  return index;
}

/** Lista de IDs de una palabra; evita propiedades heredadas como "constructor". */
export function postings(index: WordIndex, word: string): number[] {
  return Object.hasOwn(index, word) ? index[word] : [];
}

/** Intersección de listas ordenadas: O(n + m), sin crear sets. */
export function intersectSorted(a: readonly number[], b: readonly number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push(a[i]);
      i++;
      j++;
    } else if (a[i] < b[j]) i++;
    else j++;
  }
  return out;
}

export function unionSorted(a: readonly number[], b: readonly number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (j >= b.length || (i < a.length && a[i] < b[j])) out.push(a[i++]);
    else if (i >= a.length || b[j] < a[i]) out.push(b[j++]);
    else {
      out.push(a[i]);
      i++;
      j++;
    }
  }
  return out;
}
