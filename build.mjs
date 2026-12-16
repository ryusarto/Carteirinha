import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(root, 'dist');
const files = [
  'index.html', 'styles.css', 'app.js', 'student.js', 'manifest.webmanifest',
  'assets/henrique.jpg', 'assets/icon.svg', 'assets/apple-touch-icon.png',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/carteirinha-qr.svg',
  ...Array.from({ length: 8 }, (_, index) => `assets/qr-${index}.svg`),
];
await rm(output, { recursive: true, force: true });
await mkdir(resolve(output, 'assets'), { recursive: true });
const hash = createHash('sha256');
for (const file of files) {
  const content = await readFile(resolve(root, file));
  hash.update(file).update(content);
  await cp(resolve(root, file), resolve(output, file));
}
const worker = await readFile(resolve(root, 'sw.js'), 'utf8');
hash.update(worker);
const version = hash.digest('hex').slice(0, 16);
await writeFile(resolve(output, 'sw.js'), worker.replace("const VERSION = 'v1';", `const VERSION = '${version}';`));
await writeFile(resolve(output, '.nojekyll'), '');
console.log(`Build pronto: dist/ (cache ${version}). Apenas os arquivos do aplicativo serão publicados.`);
