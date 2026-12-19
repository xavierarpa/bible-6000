// Prepara dist-app/ con todo lo que necesita la app de escritorio:
// servidor empaquetado, runtime de Node, interfaz web y datos generados.
import { build } from 'esbuild';
import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'dist-app');

if (!existsSync(join(root, 'data', 'generated', 'canon.json'))) {
  throw new Error('Falta data/generated. Ejecuta `npm run build:data` antes de preparar la app.');
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data'), { recursive: true });

await build({
  entryPoints: [join(root, 'src', 'serve.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  outfile: join(out, 'server.mjs'),
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});

copyFileSync(process.execPath, join(out, process.platform === 'win32' ? 'node.exe' : 'node'));
cpSync(join(root, 'web'), join(out, 'web'), { recursive: true });
cpSync(join(root, 'data', 'generated'), join(out, 'data', 'generated'), { recursive: true });
cpSync(join(root, 'data', 'tags'), join(out, 'data', 'tags'), { recursive: true });

console.log(`App preparada en ${out}`);
