import { describe, expect, it } from 'vitest';
import { parseUsfm } from '../src/sources/usfm.js';

describe('parseUsfm', () => {
  it('quita marcadores \\w con Strong, notas y encabezados, y conserva el texto', () => {
    const usfm = [
      '\\id GEN Genesis',
      '\\c 1',
      '\\s Título',
      '\\p',
      '\\v 1 \\w EN el principio|strong="H7225"\\w* \\f + \\fr 1:1 \\ft nota\\f* crió Dios.',
    ].join('\n');
    expect(parseUsfm(usfm)).toEqual([{ code: 'GEN', chapter: 1, verse: 1, text: 'EN el principio crió Dios.' }]);
  });

  it('une las líneas de poesía al versículo en curso', () => {
    const usfm = ['\\id PSA', '\\c 23', '\\v 1 Jehová es mi pastor;', '\\q1 nada me faltará.', '\\v 2 En lugares de delicados pastos me hará descansar.'].join('\n');
    expect(parseUsfm(usfm).map((v) => v.text)).toEqual([
      'Jehová es mi pastor; nada me faltará.',
      'En lugares de delicados pastos me hará descansar.',
    ]);
  });
});
