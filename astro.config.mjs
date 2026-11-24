// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio provisional hasta que SIYO confirme el suyo. Se sobrescribe con SITE_URL.
const site = process.env.SITE_URL ?? 'https://siyodental.example';

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (pagina) => !/\/(gracias|404)\/?$/.test(new URL(pagina).pathname),
    }),
  ],
});
