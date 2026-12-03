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
`npm run build:produccion` **falla** mientras quede algo provisional, falte `SITE_URL` (o use `.example`), falte `PUBLIC_TURNSTILE_SITEKEY` o algún archivo de `public/` mencione el dominio provisional:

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
| `TURNSTILE_HOSTNAME` | Function | Opcional. Hostname que debe validar Turnstile (por defecto, el de la petición). Útil en local con las claves de prueba. |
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

Referencias: OWASP Top 10:2025 (A02 configuración, A03 cadena de suministro, A05 inyección), OWASP Secure Headers.

- **Cabeceras** en `public/_headers`: HSTS con preload, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, `X-Frame-Options: DENY` y CSP con `frame-ancestors 'none'`, `base-uri`, `form-action`, `object-src 'none'`.
- **`public/_routes.json`** limita las Functions a `/api/*`. Sin él, las páginas pasan por las Functions y `_headers` no se aplica (comprobado con `wrangler pages dev`).
- **CSP por hashes** generada por Astro (`security.csp`): sin `unsafe-inline` en scripts. No uses atributos `style="..."` ni scripts en línea sin pasar por Astro: la CSP los bloqueará (y el test e2e lo detecta).
- **Formulario**: comprobación de origen (CSRF), límite de 6 MB, Turnstile con verificación de hostname, honeypot, validación en servidor, firma real de las imágenes (*magic bytes*), nombres de adjuntos saneados, sin saltos de línea en cabeceras de email, HTML escapado, timeouts de 8 s y sin detalles de error al cliente.
- **Rate limiting**: regla de Cloudflare WAF al desplegar (ver Despliegue).
- **`/.well-known/security.txt`** (RFC 9116): actualizar `Contact`, `Canonical` y `Expires` con el dominio definitivo y renovarlo antes de que caduque.
- Instalar siempre con `npm ci`. Versiones fijadas (`.npmrc` → `save-exact`).
- npm 11 bloquea los scripts de instalación salvo los aprobados en `allowScripts` (`esbuild`, `workerd`). Revisa cualquier petición nueva con `npm install-scripts ls`.
- `npm run audit` forma parte de `build:produccion`.

## Diseño y movimiento

El rediseño "Nivel B" ([spec](docs/superpowers/specs/2026-11-25-rediseno-nivel-b-design.md)) sigue el lenguaje de las webs premiadas en 2025-2026 sin librerías de animación.
La versión anterior está etiquetada como `v0-base`.

| Efecto | Dónde | Técnica |
|---|---|---|
| Transiciones entre páginas | `src/styles/global.css` | `@view-transition { navigation: auto; }` (CSS nativo) |
| Foto de la tarjeta que se convierte en la cabecera del equipo | `src/scripts/transicion-foto.ts` y `[slug].astro` | Evento `pageswap` + `view-transition-name: foto-equipo` |
| Textos y fotos que se revelan al hacer scroll | Clases `.revelar` y `.revelar-foto` | `animation-timeline: view()` dentro de `@supports` |
| Titular por palabras y foto del hero | `src/components/Hero.astro` | `@keyframes` + `animation-timeline: scroll()` (parallax) |
| Franja de servicios en movimiento | `src/components/Marquee.astro` | `@keyframes`; se pausa con el ratón o el foco |
| Tarjetas apiladas | `src/components/TiposEquipoGrid.astro` | `position: sticky` (solo ≥768px) |
| Menú a pantalla completa | `src/components/Header.astro` | API `popover` (sin JS) |
| Cursor y botones magnéticos | `src/scripts/cursor.ts` | Solo con ratón (`pointer: fine`) |

Reglas:
- Todo es visible por defecto. Si el navegador no soporta un efecto, simplemente no se anima.
- Con `prefers-reduced-motion: reduce` no hay animaciones, transiciones de página ni cursor propio. Lo comprueban `tests/e2e/movimiento.spec.ts`, `cursor.spec.ts` y `portada.spec.ts`.
- `tests/e2e/accesibilidad.spec.ts` pasa axe (incluido el contraste) en las páginas principales.
- Colores en `src/styles/tokens.css`: `--color-noche` (fondo), `--color-tinta` (texto) y `--color-acento` (único acento).
- Para quitar un efecto, borra su regla o su script; el resto sigue funcionando.

## Créditos de imágenes

Las fotos de `src/assets/fotos/` son **propias de SIYO Dental** (trabajos e instalaciones reales), salvo la de compresores:

| Archivo | Uso | Origen |
|---|---|---|
| `tecnico-siyo-gabinete.jpg` | Hero de la portada | SIYO Dental |
| `sala-sillones-instalados.jpg` | Portada, franja de venta | SIYO Dental |
| `gabinete-sillon-instalado.jpg` | Sillones e imagen para compartir (`public/og-siyo.jpg`) | SIYO Dental |
| `autoclave-durr-abierto.jpg` | Autoclaves | SIYO Dental |
| `radiologia-panoramico.jpg` | Radiología | SIYO Dental |
| `aspiracion-motor-cattani.jpg` | Aspiración | SIYO Dental |
| `piezas-de-mano-revision.jpg` | Instrumental rotatorio | SIYO Dental |
| `compresor-taller.jpg` | Compresores (provisional) | [Pexels 9754814](https://www.pexels.com/photo/an-air-compressor-9754814/), Pexels License |

Las fotos se guardan optimizadas (máx. 2000 px) y **sin metadatos EXIF**: las del móvil pueden llevar la ubicación GPS de la clínica. Lo comprueba `tests/unit/fotos.test.ts`. Para añadir una foto nueva, optimízala con `sharp(...).rotate().resize(2000, 2000, { fit: 'inside' }).jpeg()` (sharp descarta los metadatos por defecto). No uses fotos en las que se vean logotipos de clínicas cliente, matrículas o personas sin su permiso.
Para añadir foto a un tipo de equipo, rellena el bloque `foto:` del Markdown en `src/content/tipos-equipo/`.
