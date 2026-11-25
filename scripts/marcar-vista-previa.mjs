// Marca un build como vista previa: ningún buscador debe indexarlo.
// Uso: node scripts/marcar-vista-previa.mjs dist
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const CABECERA = '  X-Robots-Tag: noindex, nofollow';

/**
 * Añade X-Robots-Tag al bloque "/*" ya existente de _headers.
 * No crea un bloque "/*" nuevo: Cloudflare Pages no los combina y el último
 * sustituiría al primero (se perderían CSP, HSTS, X-Frame-Options...).
 */
export function marcarVistaPrevia(dir) {
  const rutaHeaders = join(dir, '_headers');
  const lineas = readFileSync(rutaHeaders, 'utf8').split('\n');
  if (!lineas.some((l) => l.includes('X-Robots-Tag'))) {
    const inicio = lineas.findIndex((l) => l.trim() === '/*');
    if (inicio === -1) throw new Error('No hay bloque "/*" en _headers al que añadir X-Robots-Tag');
    lineas.splice(inicio + 1, 0, CABECERA);
    writeFileSync(rutaHeaders, lineas.join('\n'));
  }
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
