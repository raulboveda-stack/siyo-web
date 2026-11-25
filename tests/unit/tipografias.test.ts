import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
  });
}

describe('tipografías', () => {
  it('ningún archivo de src/ o public/ usa Dancing Script (el "dental" del logo es un trazado)', () => {
    const conDancing = [...archivos('src'), ...archivos('public')]
      .filter((f) => /\.(svg|css|astro|ts|mjs)$/.test(f))
      .filter((f) => /dancing/i.test(readFileSync(f, 'utf8')));
    expect(conDancing).toEqual([]);
  });

  it('la fuente Dancing Script no es una dependencia', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })).not.toContain('@fontsource/dancing-script');
  });
});
