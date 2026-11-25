// Marca un build como vista previa: ningún buscador debe indexarlo.
// Uso: node scripts/marcar-vista-previa.mjs dist
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BLOQUE = '/*\n  X-Robots-Tag: noindex, nofollow\n';

export function marcarVistaPrevia(dir) {
  const rutaHeaders = join(dir, '_headers');
  const actual = readFileSync(rutaHeaders, 'utf8');
  if (!actual.includes('X-Robots-Tag')) writeFileSync(rutaHeaders, `${actual.trimEnd()}\n\n${BLOQUE}`);
  writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Uso: node scripts/marcar-vista-previa.mjs <carpeta-del-build>');
    process.exit(1);
  }
  marcarVistaPrevia(dir);
  console.log(`Vista previa marcada como noindex en ${dir}`);
}
