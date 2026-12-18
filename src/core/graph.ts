import type { CrossRefEdge } from '../sources/openbible.js';

/** Lista de adyacencia compacta: offsets[i]..offsets[i+1] indexa targets/votes del nodo i. */
export interface Csr {
  offsets: Uint32Array;
  targets: Uint32Array;
  votes: Uint16Array;
}

export interface CrossRefData {
  n: number;
  out: Csr;
  in: Csr;
}

const MAGIC = 'BXR1';

/**
 * Construye CSR en ambas direcciones. Los IDs de versículo son 1-based;
 * internamente se guardan 0-based (id - 1). Duplicados se resuelven quedándose con más votos.
 */
export function buildCrossRefs(n: number, edges: CrossRefEdge[]): CrossRefData {
  const best = new Map<number, CrossRefEdge>();
  for (const e of edges) {
    const key = (e.from - 1) * (n + 1) + (e.to - 1);
    const prev = best.get(key);
    if (!prev || e.votes > prev.votes) best.set(key, e);
  }
  const unique = [...best.values()];
  return { n, out: toCsr(n, unique, (e) => [e.from - 1, e.to - 1]), in: toCsr(n, unique, (e) => [e.to - 1, e.from - 1]) };
}

function toCsr(n: number, edges: CrossRefEdge[], key: (e: CrossRefEdge) => [number, number]): Csr {
  const offsets = new Uint32Array(n + 1);
  for (const e of edges) offsets[key(e)[0] + 1]++;
  for (let i = 0; i < n; i++) offsets[i + 1] += offsets[i];
  const cursor = offsets.slice(0, n);
  const targets = new Uint32Array(edges.length);
  const votes = new Uint16Array(edges.length);
  for (const e of edges) {
    const [src, dst] = key(e);
    const pos = cursor[src]++;
    targets[pos] = dst;
    votes[pos] = Math.min(e.votes, 65535);
  }
  return { offsets, targets, votes };
}

/** Formato binario: "BXR1" | u32 n | u32 e | out(offsets, targets, votes) | in(offsets, targets, votes) */
export function encodeCrossRefs(data: CrossRefData): Buffer {
  const e = data.out.targets.length;
  const size = 12 + 2 * ((data.n + 1) * 4 + e * 4 + e * 2);
  const buf = Buffer.alloc(size);
  buf.write(MAGIC, 0, 'ascii');
  buf.writeUInt32LE(data.n, 4);
  buf.writeUInt32LE(e, 8);
  let pos = 12;
  for (const csr of [data.out, data.in]) {
    pos = writeArray(buf, pos, csr.offsets);
    pos = writeArray(buf, pos, csr.targets);
    pos = writeArray(buf, pos, csr.votes);
  }
  return buf;
}

export function decodeCrossRefs(buf: Buffer): CrossRefData {
  if (buf.toString('ascii', 0, 4) !== MAGIC) throw new Error('Archivo de referencias cruzadas inválido');
  const n = buf.readUInt32LE(4);
  const e = buf.readUInt32LE(8);
  let pos = 12;
  const read = (): Csr => {
    const offsets = readArray(buf, pos, Uint32Array, n + 1) as Uint32Array;
    pos += (n + 1) * 4;
    const targets = readArray(buf, pos, Uint32Array, e) as Uint32Array;
    pos += e * 4;
    const votes = readArray(buf, pos, Uint16Array, e) as Uint16Array;
    pos += e * 2;
    return { offsets, targets, votes };
  };
  const out = read();
  const inbound = read();
  return { n, out, in: inbound };
}

function writeArray(buf: Buffer, pos: number, arr: Uint32Array | Uint16Array): number {
  const bytes = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
  bytes.copy(buf, pos);
  return pos + bytes.length;
}

/** Copia para garantizar alineación; Buffer puede apuntar a un offset impar del pool. */
function readArray(buf: Buffer, pos: number, Ctor: typeof Uint32Array | typeof Uint16Array, count: number) {
  const bytes = buf.subarray(pos, pos + count * Ctor.BYTES_PER_ELEMENT);
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return new Ctor(copy.buffer);
}
