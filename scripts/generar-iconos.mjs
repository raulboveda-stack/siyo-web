// Genera favicon.ico, apple-touch-icon e iconos del manifiesto a partir de public/favicon.svg.
// Uso: node scripts/generar-iconos.mjs   (vuelve a ejecutarlo si cambia el favicon)
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const svg = readFileSync('public/favicon.svg');
const png = (tam, fondo) => {
  let img = sharp(svg, { density: 384 }).resize(tam, tam);
  if (fondo) img = img.flatten({ background: fondo });
  return img.png().toBuffer();
};

// ICO con imágenes PNG embebidas (formato admitido por todos los navegadores actuales).
function ico(imagenes) {
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(imagenes.length, 4);
  let desplazamiento = 6 + 16 * imagenes.length;
  const entradas = imagenes.map(({ tam, datos }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(tam >= 256 ? 0 : tam, 0);
    e.writeUInt8(tam >= 256 ? 0 : tam, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(datos.length, 8);
    e.writeUInt32LE(desplazamiento, 12);
    desplazamiento += datos.length;
    return e;
  });
  return Buffer.concat([cabecera, ...entradas, ...imagenes.map((i) => i.datos)]);
}

const icoImgs = [];
for (const tam of [16, 32, 48]) icoImgs.push({ tam, datos: await png(tam) });
writeFileSync('public/favicon.ico', ico(icoImgs));
writeFileSync('public/apple-touch-icon.png', await png(180, '#ffffff'));
writeFileSync('public/icono-192.png', await png(192));
writeFileSync('public/icono-512.png', await png(512));
console.log('Iconos generados en public/');
