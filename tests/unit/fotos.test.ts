import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const DIR_FOTOS = 'src/assets/fotos';

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
  });
}

// Fotos de banco de imágenes que se sustituyeron por fotos propias de SIYO.
const FOTOS_DE_BANCO = [
  'gabinete-sillon-azul.jpg',
  'gabinete-lupas.jpg',
  'autoclave-abierto.jpg',
  'radiologia-panel.jpg',
  'piezas-de-mano.jpg',
  'aspiracion-eyector.jpg',
  'gabinete-sillon-oscuro.jpg',
];

describe('fotos', () => {
  it('ninguna foto lleva metadatos EXIF (las del móvil traen la ubicación GPS de la clínica)', async () => {
    const conExif: string[] = [];
    for (const f of readdirSync(DIR_FOTOS)) {
      const meta = await sharp(join(DIR_FOTOS, f)).metadata();
      if (meta.exif) conExif.push(f);
    }
    expect(conExif).toEqual([]);
  });

  it('la web ya no usa las fotos de banco sustituidas por fotos propias', () => {
    const fuentes = archivos('src').filter((f) => /\.(astro|md|ts)$/.test(f));
    const usos = fuentes.flatMap((f) => {
      const texto = readFileSync(f, 'utf8');
      return FOTOS_DE_BANCO.filter((foto) => texto.includes(foto)).map((foto) => `${f}: ${foto}`);
    });
    expect(usos).toEqual([]);
  });

  it('cada foto referenciada existe', () => {
    const disponibles = new Set(readdirSync(DIR_FOTOS));
    const fuentes = archivos('src').filter((f) => /\.(astro|md|ts)$/.test(f));
    const rotas = fuentes.flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/assets\/fotos\/([\w.-]+\.jpe?g)/g)]
        .map((m) => m[1])
        .filter((foto) => !disponibles.has(foto))
        .map((foto) => `${f}: ${foto}`),
    );
    expect(rotas).toEqual([]);
  });
});
