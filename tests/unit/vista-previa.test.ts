import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { marcarVistaPrevia } from '../../scripts/marcar-vista-previa.mjs';

let dir: string;
const HEADERS = '/*\n  X-Frame-Options: DENY\n  Content-Security-Policy: frame-ancestors \'none\'\n\n/api/*\n  Cache-Control: no-store\n';
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vista-previa-'));
  writeFileSync(join(dir, '_headers'), HEADERS);
  writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
});

const leer = () => readFileSync(join(dir, '_headers'), 'utf8');

describe('marcarVistaPrevia', () => {
  // Cloudflare Pages no combina dos bloques "/*": el último sustituye al primero y se perderían CSP, HSTS, etc.
  it('añade X-Robots-Tag dentro del bloque /* existente, sin crear otro', () => {
    marcarVistaPrevia(dir);
    const h = leer();
    expect(h.match(/^\/\*$/gm)).toHaveLength(1);
    const bloque = h.split(/\n\s*\n/)[0];
    expect(bloque).toContain('X-Frame-Options: DENY');
    expect(bloque).toContain("Content-Security-Policy: frame-ancestors 'none'");
    expect(bloque).toContain('X-Robots-Tag: noindex, nofollow');
    expect(h).toContain('/api/*\n  Cache-Control: no-store');
  });
  it('falla si no hay bloque /* al que añadirlo', () => {
    writeFileSync(join(dir, '_headers'), '/api/*\n  Cache-Control: no-store\n');
    expect(() => marcarVistaPrevia(dir)).toThrow(/\/\*/);
  });
  it('sustituye robots.txt por uno que bloquea todo', () => {
    marcarVistaPrevia(dir);
    expect(readFileSync(join(dir, 'robots.txt'), 'utf8')).toBe('User-agent: *\nDisallow: /\n');
  });
  it('es idempotente', () => {
    marcarVistaPrevia(dir);
    marcarVistaPrevia(dir);
    expect(leer().match(/X-Robots-Tag/g)).toHaveLength(1);
  });
});
