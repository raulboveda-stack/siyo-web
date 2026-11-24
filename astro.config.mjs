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
  security: {
    // CSP por hashes (meta). Las directivas que una <meta> no admite
    // (frame-ancestors, etc.) van como cabecera en public/_headers.
    csp: {
      algorithm: 'SHA-384',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com",
        "frame-src https://challenges.cloudflare.com https://www.google.com",
      ],
      scriptDirective: {
        resources: ["'self'", 'https://challenges.cloudflare.com', 'https://static.cloudflareinsights.com'],
      },
    },
  },
});
