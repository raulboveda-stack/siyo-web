# Web SIYO Dental — Fase 1: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** construir la fase 1 de la web de SIYO Dental en local: portada, servicio técnico con una página por tipo de equipo, sobre SIYO, contacto, formularios de avería y presupuesto, textos legales y SEO local base. La fase 1 deja todo listo para desplegar en cuanto se decida a nombre de quién van las cuentas.

**Arquitectura:**
- Sitio estático con Astro. Todo el contenido editable vive en *content collections* (Markdown/JSON) desde el primer día, para que el CMS de la fase 2 se conecte sin tocar las páginas.
- Los formularios se envían a una Cloudflare Pages Function, que valida, verifica Turnstile y manda el email con Resend.
- Sin cookies de terceros.

**Stack:**
- Astro 7.x, TypeScript y CSS propio con variables (sin framework CSS).
- `@astrojs/sitemap`, `@fontsource-variable/manrope`.
- Vitest para pruebas unitarias y Playwright para pruebas e2e.
- Wrangler 4.x (Pages Functions), Resend (email) y Cloudflare Turnstile (anti-spam).

**Spec:** `docs/superpowers/specs/2026-11-24-web-siyo-design.md`

## Global Constraints

- Solo español (`lang="es"`). Las URLs van en español, en minúsculas y sin acentos.
- No hay tienda, precios, carrito ni área de clientes. Todo CTA de venta es "Pedir presupuesto".
- No hay cookies de terceros: nada de Google Fonts, ni mapas o vídeos incrustados que se carguen al entrar, ni analítica con cookies.
- Las tipografías se alojan en el propio sitio (`@fontsource-variable/manrope`).
- Paleta (tokens en `src/styles/tokens.css`):
  - `--color-salvia: #e3efe3` (fondos)
  - `--color-antracita: #3a3d40` (texto y logo)
  - `--color-blanco: #ffffff`
  - `--color-verde: #1f4d3a` (acento y botones; contraste AA sobre blanco)
- Lighthouse en móvil ≥ 95 en Performance y SEO en cada página.
- No se usan fotos de banco de imágenes. Mientras SIYO no entregue fotos, se usan placeholders neutros marcados como provisionales.
- Todo contenido provisional lleva `provisional: true` en su frontmatter o JSON.
- Datos de empresa verificados (Google Maps, 2026-11-24):
  - Nombre: "Siyo dental"
  - Dirección: "C. Sta. Isabel, 4, 26002 Logroño, La Rioja"
  - Teléfono: "646 49 10 28"
  - `mostrarDireccion: true`
  - WhatsApp, email y horario: provisionales.
- Tipos de equipo iniciales (slugs): `sillones-dentales`, `autoclaves`, `radiologia-dental`, `compresores`, `aspiracion`, `instrumental-rotatorio`.
- Los textos de marca no dicen "oficial" ni "servicio técnico oficial". Se usa "trabajamos con" o "reparamos equipos de".
- Repositorio Git propio en `C:\agente-ia\proyectos\siyo-web` (anidado; no se commitea en el repo de `C:\agente-ia`).

## Review Focus

1. **Teléfonos con espacios, prefijo `+34` o sin él.** Los enlaces `tel:` y `wa.me` deben normalizarse siempre a `+34646491028` y `34646491028`. Lo cubre la tarea 2.
2. **Formulario enviado sin JavaScript o con Turnstile fallido.** El servidor debe responder con una redirección a `/contacto/?error=...` que conserve el motivo, nunca con un 500 ni con una página en blanco. Lo cubre la tarea 8.
3. **Campos enormes, honeypot relleno o más de 3 fotos / más de 5 MB.** Se rechazan con un error claro y no se envía email. Lo cubren las tareas 7 y 8.
4. **Barra fija de Llamar/WhatsApp en móvil tapando el botón de enviar o el pie.** El `body` tiene `padding-bottom` igual a la altura de la barra. Lo cubre la tarea 2 (e2e con viewport 375×812).
5. **Contenido provisional publicado por error.** `npm run build:produccion` falla si queda algún `provisional: true`. Lo cubre la tarea 9.

---

## Estructura de archivos

```
siyo-web/
├── astro.config.mjs            site, integraciones (sitemap)
├── package.json                scripts: dev, build, build:produccion, test, test:e2e, check:provisional
├── tsconfig.json, vitest.config.ts, playwright.config.ts, wrangler.toml
├── public/                     favicon.svg, robots.txt
├── functions/api/formulario.ts Pages Function: valida, verifica Turnstile, envía con Resend
├── scripts/check-provisional.mjs
├── src/
│   ├── content.config.ts       colecciones: empresa (file), tiposEquipo (glob), resenas (file), legales (glob)
│   ├── content/
│   │   ├── empresa.json
│   │   ├── resenas.json        [] inicialmente
│   │   ├── tipos-equipo/*.md
│   │   └── legales/{aviso-legal,privacidad,cookies}.md
│   ├── lib/
│   │   ├── telefono.ts         normalización tel/wa
│   │   ├── schema.ts           JSON-LD
│   │   └── formulario.ts       validación compartida cliente/servidor
│   ├── styles/{tokens.css,global.css}
│   ├── assets/                 logo-siyo.svg (provisional), placeholders
│   ├── components/
│   │   ├── Seo.astro, Header.astro, Footer.astro, BarraContactoMovil.astro
│   │   ├── Hero.astro, TiposEquipoGrid.astro, Resenas.astro, ZonaServicio.astro
│   │   ├── Mapa.astro          carga bajo clic
│   │   └── Formulario.astro
│   ├── layouts/Base.astro
│   └── pages/
│       ├── index.astro, sobre-siyo.astro, contacto.astro, gracias.astro, 404.astro
│       ├── servicio-tecnico/index.astro, servicio-tecnico/[slug].astro
│       └── [legal].astro       aviso-legal, privacidad, cookies
└── tests/
    ├── unit/{telefono,schema,formulario,api-formulario,check-provisional}.test.ts
    └── e2e/{base,seo,servicio-tecnico,portada,contacto,formulario}.spec.ts
```

---

### Tarea 1: Proyecto, herramientas y layout base

**Archivos:**
- Crear: proyecto Astro, `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/pages/index.astro` (mínima), `vitest.config.ts`, `playwright.config.ts`, `.gitignore`
- Test: `tests/e2e/base.spec.ts`

**Interfaces:**
- Produce: `Base.astro` con props `{ titulo: string; descripcion: string; rutaCanonica: string; jsonLd?: object[] }`. Renderiza `<html lang="es">`, el Header, `<main>` con slot, el Footer y la barra móvil (tarea 2).
- Produce: scripts `npm run dev | build | test | test:e2e`. Playwright arranca `astro preview` en el puerto 4321.

- [ ] **Paso 1:** `git init` en `C:\agente-ia\proyectos\siyo-web` y `npm create astro@latest . -- --template minimal --typescript strict --no-install --no-git`. Luego `npm i` y `npm i -D vitest @playwright/test` y `npx playwright install chromium`.
- [ ] **Paso 2: test que falla** (`tests/e2e/base.spec.ts`):
  - `portada tiene lang es y un único h1`: `html[lang="es"]` existe; `h1` cuenta 1.
  - `header enlaza secciones`: hay enlaces con `href` `/servicio-tecnico/`, `/sobre-siyo/` y `/contacto/`.
  - `no carga recursos de terceros`: escucha las peticiones; ninguna URL tiene un host distinto de `localhost`.
- [ ] **Paso 3:** `npm run build && npx playwright test tests/e2e/base.spec.ts` → FALLA.
- [ ] **Paso 4:** implementar tokens (Global Constraints), Manrope importada en `global.css`, Header (logo + navegación: Servicio técnico · Sobre SIYO · Contacto; en fase 2 se añaden Equipos y Trabajos), Footer (datos de empresa en texto fijo por ahora, enlaces legales) y `Base.astro`.
- [ ] **Paso 5:** volver a ejecutar → PASA.
- [ ] **Paso 6:** commit `feat: proyecto Astro con layout base y tokens de marca`.

### Tarea 2: Datos de empresa, teléfonos y barra de contacto móvil

**Archivos:**
- Crear: `src/content.config.ts` (colección `empresa`), `src/content/empresa.json`, `src/lib/telefono.ts`, `src/components/BarraContactoMovil.astro`
- Modificar: `Header.astro`, `Footer.astro`, `Base.astro` (leer datos de `empresa`)
- Test: `tests/unit/telefono.test.ts`, añadir a `tests/e2e/base.spec.ts`

**Interfaces:**
- Produce: esquema `empresa` (zod):
  ```ts
  { id: 'siyo', nombre: string, telefono: string, whatsapp: string, email: string,
    direccion: { calle: string, cp: string, localidad: string, provincia: string },
    mostrarDireccion: boolean, horario: { dias: string, horas: string }[],
    zonaServicio: string[], marcas: { nombre: string }[], instagram: string,
    googleMapsUrl: string, provisional: string[] }   // provisional = campos aún no confirmados
  ```
  Exportar `type Empresa = CollectionEntry<'empresa'>['data']` desde `src/lib/tipos.ts`. `empresa.json` contiene los datos verificados (Global Constraints). `whatsapp` es igual que el teléfono, `email: "info@ejemplo.invalid"`, `zonaServicio: ["Logroño", "La Rioja"]`, `instagram: "https://www.instagram.com/siyo_dental/"`, `provisional: ["whatsapp","email","horario","marcas"]`.
- Produce: `enlaceTel(numero: string): string` → `"tel:+34646491028"`; `enlaceWhatsApp(numero: string, mensaje?: string): string` → `"https://wa.me/34646491028?text=..."` (`encodeURIComponent`); `formatoVisible(numero: string): string` → `"646 49 10 28"`.

- [ ] **Paso 1: tests que fallan** (`telefono.test.ts`):
  - `enlaceTel` con `"646 49 10 28"`, `"+34 646491028"`, `"0034646491028"` → `"tel:+34646491028"`.
  - `enlaceWhatsApp("646 49 10 28", "Avería en autoclave")` → `"https://wa.me/34646491028?text=Aver%C3%ADa%20en%20autoclave"`; sin mensaje no lleva `?text`.
  - `enlaceTel("123")` lanza `Error("Teléfono no válido")` (los móviles y fijos españoles tienen 9 dígitos tras el prefijo).
  - `formatoVisible("+34646491028")` → `"646 49 10 28"`.
- [ ] **Paso 2:** `npx vitest run tests/unit/telefono.test.ts` → FALLA.
- [ ] **Paso 3:** implementar `telefono.ts`, la colección `empresa` y `BarraContactoMovil.astro`. La barra es visible solo por debajo de 768 px, fija abajo, con dos botones: "Llamar" y "WhatsApp". `body` tiene `padding-bottom: var(--alto-barra-movil)` en ese breakpoint. Header y Footer leen de `empresa`.
- [ ] **Paso 4: e2e** (`base.spec.ts`, viewport 375×812):
  - `barra móvil visible con tel y wa`: `a[href="tel:+34646491028"]` y `a[href^="https://wa.me/34646491028"]` son visibles.
  - `barra no tapa el pie`: tras hacer scroll al final, el `boundingBox` del último enlace del footer no se solapa con el de la barra.
  - En el viewport de 1280 px la barra no es visible.
- [ ] **Paso 5:** `npx vitest run && npm run build && npx playwright test` → PASA.
- [ ] **Paso 6:** commit `feat: datos de empresa, enlaces de teléfono/WhatsApp y barra móvil`.

### Tarea 3: SEO base (meta, JSON-LD, sitemap, robots)

**Archivos:**
- Crear: `src/lib/schema.ts`, `src/components/Seo.astro`, `public/robots.txt`
- Modificar: `astro.config.mjs` (`site: "https://siyodental.example"` provisional, configurable con `SITE_URL`; integración `@astrojs/sitemap`), `Base.astro` (usa `Seo`)
- Test: `tests/unit/schema.test.ts`, `tests/e2e/seo.spec.ts`

**Interfaces:**
- Consume: tipo `Empresa` (tarea 2).
- Produce: `localBusinessJsonLd(empresa: Empresa, siteUrl: string): object`. Devuelve `@type: "LocalBusiness"`, `name`, `telephone` en formato `+34...`, `url`, `areaServed` (de `zonaServicio`), `sameAs: [instagram, googleMapsUrl]` y `address` (`PostalAddress`, `addressCountry: "ES"`) **solo si** `mostrarDireccion`.
- Produce: `breadcrumbJsonLd(items: { nombre: string; ruta: string }[], siteUrl: string): object`.
- Produce: `Seo.astro` emite `<title>`, `meta description`, `link canonical`, `og:title`, `og:description`, `og:url`, `og:locale=es_ES` y un `<script type="application/ld+json">` por objeto de `jsonLd`.

- [ ] **Paso 1: tests que fallan** (`schema.test.ts`):
  - Con `mostrarDireccion: true`, `address.streetAddress === "C. Sta. Isabel, 4"`, `postalCode === "26002"` y `addressLocality === "Logroño"`.
  - Con `mostrarDireccion: false`, no hay clave `address`, pero `areaServed` sigue presente.
  - `telephone === "+34646491028"`.
  - `breadcrumbJsonLd` produce `itemListElement` con `position` 1..n y URLs absolutas.
- [ ] **Paso 2:** ejecutar → FALLA. **Paso 3:** implementar. **Paso 4:** ejecutar → PASA.
- [ ] **Paso 5: e2e** (`seo.spec.ts`), recorriendo todas las rutas de `dist/sitemap-0.xml`:
  - Cada página tiene `title` y `meta description` no vacíos, y ambos son únicos entre páginas.
  - Hay un único `h1` y el `canonical` es absoluto.
  - Todo `ld+json` hace `JSON.parse` sin error.
  - La portada contiene un `LocalBusiness`.
  - `robots.txt` contiene `Sitemap:`.
- [ ] **Paso 6:** build + e2e → PASA. Commit `feat: SEO base con JSON-LD, sitemap y robots`.

### Tarea 4: Servicio técnico y páginas por tipo de equipo

**Archivos:**
- Crear: colección `tiposEquipo` en `content.config.ts`, `src/content/tipos-equipo/<slug>.md` ×6, `src/pages/servicio-tecnico/index.astro`, `src/pages/servicio-tecnico/[slug].astro`, `src/components/TiposEquipoGrid.astro`
- Test: `tests/e2e/servicio-tecnico.spec.ts`

**Interfaces:**
- Produce: esquema `tiposEquipo`: `{ titulo: string; resumen: string; seoTitulo: string; seoDescripcion: string; icono: string; orden: number; provisional: boolean }`. El cuerpo es Markdown.
- Produce: `TiposEquipoGrid.astro` (props `{ tipos: CollectionEntry<'tiposEquipo'>[] }`), que enlaza cada tipo a `/servicio-tecnico/<slug>/`.
- Produce: CTA de avería, `/contacto/?motivo=averia&equipo=<slug>`, y mensaje de WhatsApp `"Hola, tengo una avería en: <titulo>"`.

- [ ] **Paso 1:** escribir los 6 Markdown con `provisional: true`.
  - Ejemplo de `seoTitulo`: `"Reparación de autoclaves en Logroño y La Rioja | SIYO Dental"`.
  - Cuerpo de 150–250 palabras: qué averías típicas se atienden, cómo funciona el servicio y la zona.
- [ ] **Paso 2: e2e que falla:**
  - `/servicio-tecnico/` lista 6 enlaces en orden.
  - Cada `/servicio-tecnico/<slug>/` responde 200, su `h1` es igual a `titulo`, tiene un enlace `/contacto/?motivo=averia&equipo=<slug>` y un enlace `wa.me` cuyo `text` contiene el título.
  - Tiene breadcrumb JSON-LD con 3 niveles.
- [ ] **Paso 3:** implementar las colecciones y las páginas. **Paso 4:** build + e2e → PASA.
- [ ] **Paso 5:** commit `feat: páginas de servicio técnico por tipo de equipo`.

### Tarea 5: Portada

**Archivos:**
- Crear: `src/components/Hero.astro`, `src/components/Resenas.astro`, `src/components/ZonaServicio.astro`, colección `resenas` + `src/content/resenas.json` (`[]`)
- Modificar: `src/pages/index.astro`
- Test: `tests/e2e/portada.spec.ts`

**Interfaces:**
- Consume: `TiposEquipoGrid` (tarea 4), `empresa` (tarea 2), `enlaceTel`/`enlaceWhatsApp`.
- Produce: esquema `resenas`: `{ autor: string; texto: string; estrellas: 1|2|3|4|5; enlace?: string }[]`. `Resenas.astro` no renderiza nada si la lista está vacía.

- [ ] **Paso 1: e2e que falla:**
  - El `h1` contiene "Servicio técnico y equipamiento dental en La Rioja".
  - El botón "Tengo una avería" enlaza a `/contacto/?motivo=averia`.
  - El botón "Equipar mi clínica" enlaza a `/contacto/?motivo=presupuesto`.
  - Ambos están dentro del primer viewport, tanto en 375×812 como en 1280×800.
  - La sección de tipos tiene 6 tarjetas.
  - Con `resenas.json` vacío no existe `[data-seccion="resenas"]`.
  - La zona de servicio menciona "La Rioja".
- [ ] **Paso 2:** implementar siguiendo el boceto de la spec, sección 5.4. Fila de marcas: solo nombres desde `empresa.marcas` con el texto "Trabajamos con", y se oculta si la lista está vacía. Las secciones "Equipos destacados" y "Trabajos recientes" quedan fuera (fase 2).
- [ ] **Paso 3:** build + e2e → PASA. Commit `feat: portada con dos caminos, tipos de equipo y zona de servicio`.

### Tarea 6: Sobre SIYO, contacto, legales y 404

**Archivos:**
- Crear: `src/pages/sobre-siyo.astro`, `src/pages/contacto.astro`, `src/components/Mapa.astro`, colección `legales` + 3 Markdown, `src/pages/[legal].astro`, `src/pages/404.astro`
- Test: `tests/e2e/contacto.spec.ts`

**Interfaces:**
- Produce: `Mapa.astro` (props `{ direccion: string; googleMapsUrl: string }`). Muestra un botón "Ver mapa"; solo al pulsarlo inserta el `iframe` de Google Maps. Al lado hay un enlace "Abrir en Google Maps".
- Produce: `contacto.astro` monta `Formulario` (tarea 7) en el hueco `#formulario`. En esta tarea se deja un contenedor vacío con ese id.

- [ ] **Paso 1: e2e que falla:**
  - En `/contacto/`, al cargar no hay ningún `iframe` ni peticiones a `google.com`; tras pulsar "Ver mapa" existe un `iframe[src*="google.com/maps"]`.
  - Se muestran la dirección, el teléfono y el horario.
  - Con `mostrarDireccion: false`, ni la dirección ni el mapa se renderizan (probar con un build que use la variable de entorno `SIYO_TEST_OCULTAR_DIRECCION=1`, que sobrescribe el valor en `content.config.ts`).
  - `/aviso-legal/`, `/privacidad/` y `/cookies/` responden 200.
  - Una ruta inexistente muestra la 404 con un enlace a `/`.
- [ ] **Paso 2:** escribir los legales provisionales (LSSI-CE y RGPD), con huecos `[RAZÓN SOCIAL]`, `[CIF]` y `[DOMICILIO]` y `provisional: true`. La política de cookies declara que no hay cookies propias de seguimiento y menciona el mapa bajo clic. "Sobre SIYO" incluye equipo, zona de servicio y marcas ("trabajamos con").
- [ ] **Paso 3:** implementar. **Paso 4:** build + e2e → PASA. Commit `feat: páginas sobre SIYO, contacto con mapa bajo clic y legales`.

### Tarea 7: Formulario (cliente) y validación compartida

**Archivos:**
- Crear: `src/lib/formulario.ts`, `src/components/Formulario.astro`, `src/pages/gracias.astro`
- Modificar: `contacto.astro` (monta el formulario)
- Test: `tests/unit/formulario.test.ts`, `tests/e2e/formulario.spec.ts`

**Interfaces:**
- Produce:
  ```ts
  type Motivo = 'averia' | 'presupuesto';
  interface DatosFormulario { motivo: Motivo; clinica: string; contacto: string; telefono: string;
    email: string; poblacion: string; tipoEquipo?: string; marcaModelo?: string;
    mensaje: string; urgencia?: 'normal' | 'urgente'; consentimiento: boolean; web?: string /* honeypot */ }
  interface ResultadoValidacion { ok: boolean; errores: Partial<Record<keyof DatosFormulario | 'fotos', string>> }
  validarFormulario(datos: DatosFormulario, fotos: { size: number; type: string }[]): ResultadoValidacion
  LIMITES = { textoCorto: 120, mensaje: 2000, fotosMax: 3, fotosBytesMax: 5 * 1024 * 1024 }
  ```
- Produce: un `<form method="post" action="/api/formulario" enctype="multipart/form-data">` con los campos de `DatosFormulario`, `fotos` (múltiple, `accept="image/*"`, solo en avería), el widget Turnstile (script `challenges.cloudflare.com`, que **solo** se carga en `/contacto/`, y se declara en la política de cookies) y la casilla de consentimiento con enlace a `/privacidad/`.
  - Se rellena desde la query: `motivo` y `equipo` (que preselecciona `tipoEquipo`).
  - Si hay `?error=<clave>`, muestra un mensaje.

- [ ] **Paso 1: tests que fallan** (`formulario.test.ts`):
  - Datos completos válidos → `ok: true`.
  - Sin `consentimiento` → `errores.consentimiento`.
  - Email `"no-es-email"` → `errores.email`.
  - Teléfono `"123"` → `errores.telefono` (reutilizar la normalización de `telefono.ts`).
  - `mensaje` de 2001 caracteres → `errores.mensaje`.
  - Honeypot `web` no vacío → `ok: false`.
  - 4 fotos → `errores.fotos`; 2 fotos que suman 6 MB → `errores.fotos`; un `type` `"application/pdf"` → `errores.fotos`.
  - `motivo: 'averia'` sin `tipoEquipo` → `errores.tipoEquipo`.
- [ ] **Paso 2:** ejecutar → FALLA. **Paso 3:** implementar `formulario.ts` → PASA.
- [ ] **Paso 4: e2e:**
  - `/contacto/?motivo=averia&equipo=autoclaves` → la opción "Avería" está marcada y `tipoEquipo` vale `autoclaves`.
  - Con `?motivo=presupuesto` no se muestra el campo de fotos.
  - Enviar vacío muestra errores en línea sin navegar (validación en cliente con `validarFormulario`).
  - `?error=turnstile` muestra un mensaje de error visible.
  - En 375×812, el botón "Enviar" es clicable y no queda tapado por la barra móvil.
- [ ] **Paso 5:** build + e2e → PASA. Commit `feat: formulario de avería y presupuesto con validación compartida`.

### Tarea 8: Envío del formulario (Pages Function)

**Archivos:**
- Crear: `functions/api/formulario.ts`, `wrangler.toml`, `.dev.vars.example` (`RESEND_API_KEY=`, `TURNSTILE_SECRET=`, `EMAIL_DESTINO=`, `EMAIL_REMITENTE=`)
- Test: `tests/unit/api-formulario.test.ts`

**Interfaces:**
- Consume: `validarFormulario`, `LIMITES` (tarea 7).
- Produce: `onRequestPost(context: { request: Request; env: Env }): Promise<Response>`. Pasos:
  1. Parsea `formData`.
  2. Verifica Turnstile (`POST https://challenges.cloudflare.com/turnstile/v0/siteverify`).
  3. Valida.
  4. Envía con Resend (`POST https://api.resend.com/emails`). Asunto: `"[Avería] <clinica> – <tipoEquipo>"` o `"[Presupuesto] <clinica>"`, con `reply_to` al email del cliente y las fotos como adjuntos en base64.
  5. Responde `303` a `/gracias/?motivo=<motivo>`.
- Errores: `303` a `/contacto/?motivo=<motivo>&error=<turnstile|validacion|envio>`. Nunca devuelve 5xx al navegador.

- [ ] **Paso 1: tests que fallan** (con `fetch` simulado mediante `vi.stubGlobal`):
  - Caso válido → 303 a `/gracias/?motivo=averia`; Resend recibe `reply_to` igual al email del cliente y el asunto empieza por `"[Avería]"`.
  - Turnstile `success:false` → 303 con `error=turnstile`, y Resend no se llama.
  - Datos inválidos → `error=validacion`, y Resend no se llama.
  - Honeypot relleno → 303 a `/gracias/` (para no dar pistas al bot), y Resend no se llama.
  - Resend devuelve 500 → `error=envio`.
  - El HTML del email escapa `<script>` cuando aparece en `mensaje`.
- [ ] **Paso 2:** ejecutar → FALLA. **Paso 3:** implementar. **Paso 4:** ejecutar → PASA.
- [ ] **Paso 5:** prueba manual local con `npx wrangler pages dev dist`, usando las claves de prueba de Turnstile (`1x0000000000000000000000000000000AA` y la *sitekey* `1x00000000000000000000AA`) y `.dev.vars` sin `RESEND_API_KEY` real. Resultado esperado: redirección a `error=envio` y ningún 500 en el log.
- [ ] **Paso 6:** commit `feat: Pages Function de envío de formularios con Turnstile y Resend`.

### Tarea 9: Control de provisionales, analítica sin cookies y verificación final

**Archivos:**
- Crear: `scripts/check-provisional.mjs`, `README.md`
- Modificar: `package.json` (scripts `check:provisional`, `build:produccion = check:provisional && astro build`), `Base.astro` (snippet de Cloudflare Web Analytics solo si existe `PUBLIC_CF_ANALYTICS_TOKEN`)
- Test: `tests/unit/check-provisional.test.ts`

**Interfaces:**
- Produce: `buscarProvisionales(dirContenido: string): string[]`. Devuelve las rutas de los Markdown con `provisional: true` y de `empresa.json` si su array `provisional` no está vacío. El script sale con código 1 y lista las rutas si hay alguna.

- [ ] **Paso 1: tests que fallan** con un directorio temporal:
  - Un `.md` con `provisional: true` → aparece en la lista.
  - Un `.md` con `provisional: false` → no aparece.
  - Un `empresa.json` con `provisional: []` → no aparece.
- [ ] **Paso 2:** implementar → PASA.
- [ ] **Paso 3:** `npm run build:produccion` → FALLA y lista los provisionales actuales. Es el comportamiento esperado hasta que SIYO entregue sus datos.
- [ ] **Paso 4:** `npm run build && npx astro preview` y `npx lighthouse http://localhost:4321/ --preset=perf --form-factor=mobile --only-categories=performance,seo,accessibility`. Repetir con `/servicio-tecnico/autoclaves/` y `/contacto/`. Esperado: Performance ≥ 95 y SEO ≥ 95. Si no se llega, corregir antes de cerrar.
- [ ] **Paso 5:** suite completa: `npx vitest run && npx playwright test` → todo en verde.
- [ ] **Paso 6:** `README.md` con cómo arrancar, las variables de entorno, la lista de datos pendientes de SIYO (spec, sección 7) y los pasos de despliegue en Cloudflare Pages (pendiente de titularidad de cuentas).
- [ ] **Paso 7:** commit `chore: control de contenido provisional, analítica sin cookies y README`.

---

### Tarea 10: Endurecimiento de seguridad (añadida a petición del cliente, 2026-11-24)

Referencias: OWASP Top 10:2025 (A02 Security Misconfiguration, A03 Software Supply Chain Failures, A05 Injection), OWASP Secure Headers Project, MDN CSP.

**Archivos:**
- Crear: `public/_headers`, `public/.well-known/security.txt`, `tests/unit/headers.test.ts`, `.npmrc`
- Modificar: `astro.config.mjs` (CSP por hashes con `security.csp`), `functions/api/formulario.ts`, `src/lib/formulario.ts`, `package.json`
- Test: `tests/unit/headers.test.ts`, ampliar `tests/unit/api-formulario.test.ts`, `tests/unit/formulario.test.ts`, `tests/e2e/seo.spec.ts`

**Requisitos:**
1. **Cabeceras** (`public/_headers`, ruta `/*`):
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`
   - `Cross-Origin-Opener-Policy: same-origin`
   - `X-Frame-Options: DENY`
   - `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests`

   Las directivas que una `<meta>` no admite van en la cabecera. Las de scripts y estilos se emiten con `security.csp` de Astro, que calcula los hashes.
2. **CSP de Astro:** `script-src 'self'` más hashes, más `https://challenges.cloudflare.com` y `https://static.cloudflareinsights.com`; `frame-src https://challenges.cloudflare.com https://www.google.com`; `connect-src 'self' https://cloudflareinsights.com`; `img-src 'self' data:`. Nada de `'unsafe-inline'` en scripts.
3. **Pages Function:**
   - CSRF: rechazar si `Origin` no coincide con el host o si `Sec-Fetch-Site` es `cross-site`.
   - Rechazar `Content-Length` mayor de 6 MB antes de parsear.
   - Quitar `\r` y `\n` de cualquier valor que vaya a cabeceras de email (asunto, `reply_to`), para evitar inyección de cabeceras.
   - Escapar el HTML del cuerpo.
   - Comprobar los *magic bytes* de las imágenes (JPEG `FFD8FF`, PNG `89504E47`, WebP `RIFF....WEBP`); el `type` declarado por el navegador no basta.
   - Sanear los nombres de archivo de los adjuntos (`[^\w.-]` → `_`, máximo 60 caracteres).
   - Poner `AbortSignal.timeout(8000)` en las llamadas a Turnstile y Resend.
   - Validar que la respuesta de Turnstile tiene `success` y que su `hostname` es el esperado.
   - No exponer nunca detalles de error al cliente.
   - Las respuestas llevan `Cache-Control: no-store`.
4. **Cadena de suministro:**
   - `.npmrc` con `save-exact=true` y `package-lock.json` commiteado.
   - Script `npm run audit` (`npm audit --audit-level=high`) incluido en `build:produccion`.
   - En el README: instalar siempre con `npm ci`.
5. **Enlaces externos:** todo `target="_blank"` lleva `rel="noopener noreferrer"`.
6. **`security.txt`** (RFC 9116) con `Contact:` (provisional) y `Expires:` a un año vista.
7. **README:** documentar la regla de rate limiting de Cloudflare WAF para `/api/formulario` (5 peticiones por minuto por IP), a aplicar al desplegar.

- [ ] **Paso 1: tests que fallan:**
  - `headers.test.ts` parsea `public/_headers` y comprueba cada cabecera exacta del punto 1.
  - `api-formulario`:
    - `Origin: https://evil.example` → redirección con `error=validacion` y Resend no se llama.
    - `content-length` de 7 MB → `error=validacion`.
    - Asunto con `"Clínica\r\nBcc: x@y.z"` → el asunto enviado no contiene `\r` ni `\n`.
    - Un PDF con `type: image/jpeg` → `error=validacion`.
    - Turnstile con `hostname` distinto → `error=turnstile`.
    - La respuesta lleva `Cache-Control: no-store`.
  - e2e `seo.spec.ts`:
    - Cada página tiene `meta[http-equiv="Content-Security-Policy"]` sin `unsafe-inline` en `script-src`.
    - Todo `a[target=_blank]` tiene `rel` con `noopener`.
    - No hay errores de CSP en la consola de ninguna página.
- [ ] **Paso 2:** ejecutar → FALLA. **Paso 3:** implementar. **Paso 4:** suite completa → PASA.
- [ ] **Paso 5:** commit `feat(seguridad): cabeceras, CSP por hashes, endurecimiento del formulario y cadena de suministro`.

## Fuera de la fase 1 (fase 2)
Catálogo de equipos, trabajos realizados, CMS (Sveltia/Decap con acceso por email/contraseña), secciones de portada "Equipos destacados" y "Trabajos recientes", campo `estado` de equipo, y despliegue y dominio.
