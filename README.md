# Web SIYO Dental

Web de SIYO Dental (Logroño): servicio técnico, reparación y venta de equipos dentales.
Astro 7 (sitio estático) + Cloudflare Pages Function para el formulario.

- Diseño: [`docs/superpowers/specs/2026-11-24-web-siyo-design.md`](docs/superpowers/specs/2026-11-24-web-siyo-design.md)
- Plan fase 1: [`docs/superpowers/plans/2026-11-24-web-siyo-fase-1.md`](docs/superpowers/plans/2026-11-24-web-siyo-fase-1.md)

## Arrancar en local

```powershell
npm ci            # instala exactamente lo que fija package-lock.json
npm run dev       # http://localhost:4321
```

Formulario con la Function (requiere `npm run build` antes):

```powershell
Copy-Item .dev.vars.example .dev.vars   # y rellena las claves
npx wrangler pages dev dist
```

## Pruebas

```powershell
npm test                       # unitarias (Vitest)
npm run build; npm run test:e2e   # e2e (Playwright)
```

Lighthouse móvil (con `npm run preview` arrancado en otra terminal):

```powershell
node scripts/lighthouse.mjs / /contacto/
```

## Contenido

Todo el contenido editable está en `src/content/`:

| Archivo | Qué es |
|---|---|
| `empresa.json` | Teléfono, WhatsApp, email, dirección, horario, zona, marcas. `mostrarDireccion` oculta la dirección y el mapa. |
| `tipos-equipo/*.md` | Una página por tipo de equipo en `/servicio-tecnico/<archivo>/`. |
| `resenas.json` | Reseñas de clientes. Vacío = la sección no se muestra. |
| `legales/*.md` | Aviso legal, privacidad y cookies. |

## Contenido provisional

Lo que aún no está confirmado por SIYO lleva `provisional: true`, aparece en la lista `provisional` de `empresa.json` o contiene huecos como `[RAZÓN SOCIAL]`.
`npm run build:produccion` **falla** mientras quede algo provisional:

```powershell
npm run check:provisional
```

### Datos pendientes de SIYO

- WhatsApp (si es distinto del teléfono), email, horario.
- Logo en vectorial (el actual es un redibujo provisional).
- Marcas que distribuyen / reparan y si alguna es oficial.
- Zona de servicio exacta.
- Datos fiscales para el aviso legal (razón social, CIF, domicilio).
- Revisión de los textos de servicio técnico y de "Sobre SIYO".
- Fotos reales (taller, técnicos, trabajos).
- Dominio.

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `SITE_URL` | build | Dominio definitivo (canonical, sitemap, JSON-LD). |
| `PUBLIC_TURNSTILE_SITEKEY` | build | Clave pública de Turnstile. Sin ella no se muestra el widget. |
| `PUBLIC_CF_ANALYTICS_TOKEN` | build | Cloudflare Web Analytics (sin cookies). Opcional. |
| `TURNSTILE_SECRET` | Function | Secreto de Turnstile. Sin él, el formulario rechaza todo. |
| `RESEND_API_KEY` | Function | Clave de Resend para enviar el email. |
| `EMAIL_DESTINO` | Function | Buzón de SIYO que recibe las solicitudes. |
| `EMAIL_REMITENTE` | Function | Remitente verificado en Resend (p. ej. `web@dominio`). |

Los secretos van en `.dev.vars` (local, ignorado por Git) y en el panel de Cloudflare Pages (producción). Nunca en el repositorio.

## Despliegue (pendiente de decidir la titularidad de las cuentas)

1. Crear el proyecto en Cloudflare Pages **a nombre de SIYO**, conectado a este repositorio.
2. Build: `npm ci && npm run build:produccion`, salida `dist`.
3. Configurar las variables de entorno anteriores.
4. Dominio propio + HTTPS (automático en Cloudflare).
5. **Regla de rate limiting en Cloudflare WAF**: `/api/formulario`, 5 peticiones por minuto por IP, acción *Block*.
6. Enviar `sitemap-index.xml` a Google Search Console.
7. Ficha de Google Business: añadir la web y **cambiar la categoría principal** (hoy es "Servicio de urgencias dentales").
8. Cambiar el enlace de la bio de Instagram a la web.

## Seguridad

- Instalar siempre con `npm ci`. Versiones fijadas (`.npmrc` → `save-exact`).
- npm 11 bloquea los scripts de instalación salvo los aprobados en `allowScripts` (`esbuild`, `workerd`). Revisa cualquier petición nueva con `npm install-scripts ls`.
- `npm run audit` forma parte de `build:produccion`.
