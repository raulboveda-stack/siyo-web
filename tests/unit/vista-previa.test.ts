import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { marcarVistaPrevia } from '../../scripts/marcar-vista-previa.mjs';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vista-previa-'));
  writeFileSync(join(dir, '_headers'), '/*\n  X-Frame-Options: DENY\n');
  writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
});

describe('marcarVistaPrevia', () => {
  it('añade X-Robots-Tag noindex a todas las rutas sin perder las cabeceras existentes', () => {
    marcarVistaPrevia(dir);
    const h = readFileSync(join(dir, '_headers'), 'utf8');
    expect(h).toContain('X-Frame-Options: DENY');
    expect(h).toMatch(/\/\*\n {2}X-Robots-Tag: noindex, nofollow/);
  });
  it('sustituye robots.txt por uno que bloquea todo', () => {
    marcarVistaPrevia(dir);
    expect(readFileSync(join(dir, 'robots.txt'), 'utf8')).toBe('User-agent: *\nDisallow: /\n');
  });
  it('es idempotente', () => {
    marcarVistaPrevia(dir);
    marcarVistaPrevia(dir);
    expect(readFileSync(join(dir, '_headers'), 'utf8').match(/X-Robots-Tag/g)).toHaveLength(1);
  });
});
