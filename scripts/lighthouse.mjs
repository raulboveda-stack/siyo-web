#!/usr/bin/env node
// Mide con Lighthouse (móvil) las rutas indicadas sobre `astro preview` (http://localhost:4321).
// Uso: node scripts/lighthouse.mjs / /contacto/ ...
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';

const PUERTO = 9223;
const MINIMOS = { performance: 95, seo: 95 };
const rutas = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];

const navegador = await chromium.launch({ args: [`--remote-debugging-port=${PUERTO}`] });
let fallo = false;
try {
  for (const ruta of rutas) {
    const { lhr } = await lighthouse(`http://localhost:4321${ruta}`, {
      port: PUERTO,
      output: 'json',
      logLevel: 'error',
      formFactor: 'mobile',
      onlyCategories: ['performance', 'seo', 'accessibility', 'best-practices'],
    });
    const notas = Object.fromEntries(Object.values(lhr.categories).map((c) => [c.id, Math.round(c.score * 100)]));
    console.log(ruta.padEnd(32), JSON.stringify(notas));
    for (const [cat, min] of Object.entries(MINIMOS)) if (notas[cat] < min) fallo = true;
    const malas = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable');
    for (const a of malas) console.log('   ·', a.id, a.displayValue ?? '');
  }
} finally {
  await navegador.close();
}
process.exit(fallo ? 1 : 0);
