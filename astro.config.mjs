// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio provisional hasta que SIYO confirme el suyo. Se sobrescribe con SITE_URL.
const site = process.env.SITE_URL ?? 'https://siyodental.example';

export default defineConfig({
  site,
  trailingSlash: 'always',
  // Sin data: URIs para fuentes/imágenes: así la CSP solo necesita 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [
    sitemap({
      filter: (pagina) => !/\/(gracias|404)\/?$/.test(new URL(pagina).pathname),
    }),
  ],
  // La CSP completa va como cabecera en public/_headers: no hay scripts en línea,
  // así que no necesita los hashes que añadía la CSP por <meta> de Astro.
});
