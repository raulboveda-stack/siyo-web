import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { buscarProvisionales, comprobarDespliegue } from '../../scripts/check-provisional.mjs';

let raiz: string;
let contenido: string;
let paginas: string;

beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'siyo-prov-'));
  contenido = join(raiz, 'content');
  paginas = join(raiz, 'pages');
  mkdirSync(join(contenido, 'tipos'), { recursive: true });
  mkdirSync(paginas, { recursive: true });
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('buscarProvisionales', () => {
  it('detecta un Markdown con provisional: true', () => {
    writeFileSync(join(contenido, 'tipos', 'a.md'), '---\ntitulo: A\nprovisional: true\n---\nTexto');
    expect(buscarProvisionales(contenido, paginas)).toEqual([join(contenido, 'tipos', 'a.md')]);
  });

  it('ignora un Markdown con provisional: false', () => {
    writeFileSync(join(contenido, 'tipos', 'b.md'), '---\ntitulo: B\nprovisional: false\n---\nTexto');
    expect(buscarProvisionales(contenido, paginas)).toEqual([]);
  });

  it('ignora provisional: true fuera del frontmatter', () => {
    writeFileSync(join(contenido, 'tipos', 'c.md'), '---\ntitulo: C\n---\nprovisional: true');
    expect(buscarProvisionales(contenido, paginas)).toEqual([]);
  });

  it('detecta empresa.json con campos provisionales y lo ignora si la lista está vacía', () => {
    const archivo = join(contenido, 'empresa.json');
    writeFileSync(archivo, JSON.stringify([{ id: 'siyo', provisional: ['email'] }]));
    expect(buscarProvisionales(contenido, paginas)).toEqual([archivo]);
    writeFileSync(archivo, JSON.stringify([{ id: 'siyo', provisional: [] }]));
    expect(buscarProvisionales(contenido, paginas)).toEqual([]);
  });

  it('detecta páginas .astro marcadas como PROVISIONAL', () => {
    const archivo = join(paginas, 'sobre.astro');
    writeFileSync(archivo, '---\n// PROVISIONAL: texto pendiente\n---\n<h1>Hola</h1>');
    expect(buscarProvisionales(contenido, paginas)).toEqual([archivo]);
  });

  it('detecta huecos [RAZÓN SOCIAL] y similares en Markdown', () => {
    const archivo = join(contenido, 'legal.md');
    writeFileSync(archivo, '---\ntitulo: Legal\nprovisional: false\n---\nTitular: [RAZÓN SOCIAL]');
    expect(buscarProvisionales(contenido, paginas)).toEqual([archivo]);
  });
});

describe('comprobarDespliegue', () => {
  const ok = { SITE_URL: 'https://siyodental.es', PUBLIC_TURNSTILE_SITEKEY: '0x4AAAAA' };

  it('acepta una configuración completa', () => {
    writeFileSync(join(raiz, 'security.txt'), 'Contact: https://siyodental.es/contacto/');
    expect(comprobarDespliegue(ok, raiz)).toEqual([]);
  });

  it('exige SITE_URL y rechaza dominios .example', () => {
    expect(comprobarDespliegue({ ...ok, SITE_URL: undefined }, raiz)).toHaveLength(1);
    expect(comprobarDespliegue({ ...ok, SITE_URL: 'https://siyodental.example' }, raiz)).toHaveLength(1);
  });

  it('exige la clave pública de Turnstile', () => {
    expect(comprobarDespliegue({ ...ok, PUBLIC_TURNSTILE_SITEKEY: '' }, raiz)).toHaveLength(1);
  });

  it('detecta el dominio provisional en public/', () => {
    writeFileSync(join(raiz, 'security.txt'), 'Contact: https://siyodental.example/contacto/');
    expect(comprobarDespliegue(ok, raiz)[0]).toContain('security.txt');
  });
});
