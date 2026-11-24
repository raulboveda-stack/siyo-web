#!/usr/bin/env node
// Falla si queda contenido provisional: impide publicar textos o datos sin confirmar.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HUECO = /\[(RAZÓN SOCIAL|CIF|DOMICILIO|EMAIL|DATOS REGISTRALES)[^\]]*\]/;

function archivos(dir) {
  let lista = [];
  let entradas;
  try {
    entradas = readdirSync(dir);
  } catch {
    return lista;
  }
  for (const nombre of entradas) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) lista = lista.concat(archivos(ruta));
    else lista.push(ruta);
  }
  return lista.sort();
}

function frontmatter(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : '';
}

/**
 * @param {string} dirContenido carpeta de contenido (Markdown y JSON)
 * @param {string} dirPaginas carpeta de páginas .astro
 * @returns {string[]} archivos con contenido provisional
 */
export function buscarProvisionales(dirContenido, dirPaginas) {
  const encontrados = [];
  for (const ruta of archivos(dirContenido)) {
    const texto = readFileSync(ruta, 'utf8');
    if (ruta.endsWith('.md')) {
      if (/^provisional:\s*true\s*$/m.test(frontmatter(texto)) || HUECO.test(texto)) encontrados.push(ruta);
    } else if (ruta.endsWith('empresa.json')) {
      const datos = JSON.parse(texto);
      if ([].concat(datos).some((e) => Array.isArray(e.provisional) && e.provisional.length > 0)) encontrados.push(ruta);
    }
  }
  for (const ruta of archivos(dirPaginas)) {
    if (ruta.endsWith('.astro') && /\bPROVISIONAL:/.test(readFileSync(ruta, 'utf8'))) encontrados.push(ruta);
  }
  return encontrados;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pendientes = buscarProvisionales('src/content', 'src');
  if (pendientes.length > 0) {
    console.error('Hay contenido provisional pendiente de confirmar por SIYO:');
    for (const p of pendientes) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log('Sin contenido provisional.');
}
