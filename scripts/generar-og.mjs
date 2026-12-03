// Genera public/og-siyo.jpg (1200×630): la imagen que muestran WhatsApp, LinkedIn, etc. al compartir la web.
// Uso: node scripts/generar-og.mjs   (vuelve a ejecutarlo al cambiar la foto o el logo)
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const ANCHO = 1200, ALTO = 630, NOCHE = '#0f1a14', TINTA = '#e8efe9', ACENTO = '#7ccf8e';
const ANCHO_FOTO = 560;

const foto = await sharp('src/assets/fotos/gabinete-sillon-instalado.jpg')
  .resize(ANCHO_FOTO, ALTO, { fit: 'cover', position: 'attention' })
  .toBuffer();

// Logo en claro sobre fondo oscuro (el negro del SVG pasa a tinta).
const logoSvg = readFileSync('src/assets/logo-siyo.svg', 'utf8').replaceAll('#1d1d1b', TINTA);
const logo = await sharp(Buffer.from(logoSvg), { density: 300 }).resize({ width: 460 }).png().toBuffer();
const { height: altoLogo } = await sharp(logo).metadata();

const franja = Buffer.from(
  `<svg width="${ANCHO - ANCHO_FOTO}" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
     <rect x="80" y="${ALTO - 120}" width="140" height="10" rx="5" fill="${ACENTO}"/>
   </svg>`,
);

await sharp({ create: { width: ANCHO, height: ALTO, channels: 3, background: NOCHE } })
  .composite([
    { input: foto, left: ANCHO - ANCHO_FOTO, top: 0 },
    { input: franja, left: 0, top: 0 },
    { input: logo, left: 80, top: Math.round((ALTO - altoLogo) / 2) - 30 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-siyo.jpg');
console.log('public/og-siyo.jpg generado');
