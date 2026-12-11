import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

function cabecerasGlobales(): Record<string, string> {
  const ruta = 'public/_headers';
  if (!existsSync(ruta)) return {};
  const lineas = readFileSync(ruta, 'utf8').split(/\r?\n/);
  const inicio = lineas.findIndex((l) => l.trim() === '/*');
  const resultado: Record<string, string> = {};
  for (const linea of lineas.slice(inicio + 1)) {
    if (!/^\s+\S/.test(linea)) break;
    const i = linea.indexOf(':');
    resultado[linea.slice(0, i).trim().toLowerCase()] = linea.slice(i + 1).trim();
  }
  return resultado;
}

const esperadas: Record<string, string> = {
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'cross-origin-opener-policy': 'same-origin',
  'x-frame-options': 'DENY',
  // CSP completa en cabecera: no hay scripts en línea, así que no hacen falta hashes.
  'content-security-policy':
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; " +
    "style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; " +
    "frame-src https://challenges.cloudflare.com https://www.google.com; " +
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
};

describe('public/_headers', () => {
  for (const [nombre, valor] of Object.entries(esperadas)) {
    it(`declara ${nombre}`, () => {
      expect(cabecerasGlobales()[nombre]).toBe(valor);
    });
  }

  it('_routes.json limita las Functions a /api/* (así _headers se aplica a todo lo estático)', () => {
    const rutas = JSON.parse(readFileSync('public/_routes.json', 'utf8'));
    expect(rutas).toEqual({ version: 1, include: ['/api/*'], exclude: [] });
  });

  it('security.txt existe con Contact y Expires', () => {
    const txt = readFileSync('public/.well-known/security.txt', 'utf8');
    expect(txt).toMatch(/^Contact: /m);
    const expira = txt.match(/^Expires: (.+)$/m)?.[1];
    expect(expira && new Date(expira).getTime()).toBeGreaterThan(Date.now());
  });
});

describe('public/_headers: CORS', () => {
  // Cloudflare Pages añade "Access-Control-Allow-Origin: *" por defecto a los estáticos; la web no lo necesita.
  it('retira Access-Control-Allow-Origin en el bloque /*', () => {
    const lineas = readFileSync('public/_headers', 'utf8').split(/\r?\n/);
    const inicio = lineas.findIndex((l) => l.trim() === '/*');
    const bloque: string[] = [];
    for (const l of lineas.slice(inicio + 1)) {
      if (!/^\s+\S/.test(l)) break;
      bloque.push(l.trim());
    }
    expect(bloque).toContain('! Access-Control-Allow-Origin');
  });
});
