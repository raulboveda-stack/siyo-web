# Rediseño nivel B — Editorial animado · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar a la web de SIYO el lenguaje visual de las webs premiadas en 2025-2026 sin perder velocidad, seguridad ni accesibilidad.

**Architecture:**
- Casi todo se hace con CSS nativo: `@view-transition` entre documentos, `animation-timeline: view()` dentro de `@supports`, `position: sticky` y la API `popover`.
- Hay dos scripts de módulo pequeños, la transición de foto entre páginas y el cursor magnético. Su lógica pura vive en `src/lib/` y tiene tests unitarios.
- El estado por defecto de todo es visible y estático.

**Tech Stack:** Astro 7.4.13 estático, CSS propio con tokens, Vitest, Playwright, `@axe-core/playwright` (dev), `@fontsource/instrument-serif`.

**Spec:** `docs/superpowers/specs/2026-11-25-rediseno-nivel-b-design.md`

## Global Constraints

- **Dependencias:** ninguna nueva en tiempo de ejecución, salvo la fuente autoalojada `@fontsource/instrument-serif`. Como desarrollo, solo `@axe-core/playwright`. Versiones exactas (`.npmrc save-exact`).
- **CSP por hashes intacta:**
  - ni `unsafe-inline`, ni atributos `style="…"`, ni CDNs;
  - el estilo dinámico solo se aplica vía CSSOM desde scripts de módulo.
- **`prefers-reduced-motion: reduce`:** sin animaciones ni transiciones de vista, y contenido visible al instante.
- **Mejora progresiva:** sin soporte de `animation-timeline` o de `@view-transition`, el contenido es visible y funcional.
- **Móvil (≤767px):**
  - la barra "Llamar / WhatsApp" sigue visible;
  - los CTA "Tengo una avería" y "Equipar mi clínica" están en el primer pantallazo a 375×812 y a 1280×800.
- **h1 de la portada:** sigue conteniendo el texto "Servicio técnico y equipamiento dental en La Rioja".
- **Lighthouse móvil:** Rendimiento ≥95 y 100 en Accesibilidad, Buenas prácticas y SEO para `/` y para `/servicio-tecnico/autoclaves/`.
- **Contraste:** WCAG AA. axe sin violaciones en `/`, `/servicio-tecnico/`, `/servicio-tecnico/autoclaves/` y `/contacto/`.
- **Tests:** los 70 unitarios y 52 e2e existentes siguen en verde.

## Review Focus

1. **Teclado en el menú `popover`:** el foco tiene que ser visible y Esc tiene que cerrarlo. Lo cubre la Task 2.
2. **Animación que no se ejecuta** (Firefox, *reduced motion*): el texto y las fotos no pueden quedarse en `opacity: 0` ni recortados. Lo cubren las Tasks 1 y 3 (test con `reducedMotion: 'reduce'`).
3. **Titular gigante en móvil:** no puede empujar los CTA fuera del primer pantallazo. Lo cubre el test existente de `portada.spec.ts`.
4. **Pantallas táctiles:** no deben aparecer ni el cursor ni el efecto magnético. Lo cubre la Task 5.
5. **Tarjetas apiladas en pantallas bajas:** no pueden tapar el enlace o el texto de la tarjeta anterior hasta dejarlo ilegible. En móvil no hay apilado (Task 4). En escritorio se revisa visualmente en la Task 6.

---

### Task 1: Tokens oscuros, tipografía, transiciones de página y utilidades de revelado

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/global.css`, `package.json`
- Create: `tests/e2e/movimiento.spec.ts`, `tests/e2e/accesibilidad.spec.ts`

**Interfaces:**
- Produces:
  - Tokens `--color-noche`, `--color-tinta`, `--color-acento` y `--fuente-acento` (Instrument Serif italic).
  - Clases globales:
    - `.revelar`: el texto sube y aparece al entrar en el viewport.
    - `.revelar-foto`: `clip-path` inset que se abre.
    - `.seccion--noche`: fondo oscuro, texto claro y enlaces en acento.
    - `.acento`: palabra en cursiva serif.
    - `.numero-seccion`: el "01 /" grande y fino.
  - Regla `@view-transition { navigation: auto; }`, que no se aplica con *reduced motion*.

- [ ] **Step 1: Write failing tests**
  - `movimiento.spec.ts`:
    - `"activa las transiciones entre páginas"`: recorre las `document.styleSheets` y comprueba que existe una regla cuyo `cssText` contiene `@view-transition`.
    - `"con reduced motion los elementos .revelar quedan visibles y sin animación"`: con `test.use({ reducedMotion: 'reduce' })`, en `/`, cada `.revelar` y cada `.revelar-foto` cumple:
      - `getComputedStyle(el).opacity === '1'`;
      - `animationName === 'none'`;
      - en las fotos, `clipPath` es `'none'`.
      - Además, como mínimo hay un elemento `.revelar`.
  - `accesibilidad.spec.ts`: `"sin violaciones axe en <ruta>"` para las 4 rutas de las Global Constraints, usando `new AxeBuilder({ page }).analyze()` y `expect(violations).toEqual([])`, con `reducedMotion: 'reduce'` para evaluar el estado final.
- [ ] **Step 2: Run them to verify they fail**
  - Run: `npm run build; npx playwright test movimiento accesibilidad`
  - Expected: FAIL. No hay regla `@view-transition` y no existe ningún `.revelar`.
  - Instalar antes `@axe-core/playwright` con `npm i -D --save-exact`.
- [ ] **Step 3: Implement**
  - Tokens:
    - `--color-noche`: verde casi negro, alrededor de `#0f1a14`.
    - `--color-tinta`: alrededor de `#e8efe9`.
    - `--color-acento`: verde SIYO claro saturado, alrededor de `#7ccf8e`, con contraste ≥4.5 sobre noche.
  - Instalar `@fontsource/instrument-serif` (solo latin-400-italic) e importarla.
  - Escala `h1` hasta `clamp(…, 9rem)` en escritorio, con tope para móvil.
  - Utilidades `.revelar` y `.revelar-foto`:
    - Por defecto, visibles.
    - Bajo `@supports (animation-timeline: view())` y `@media (prefers-reduced-motion: no-preference)`: `animation: … linear both; animation-timeline: view(); animation-range: entry 0% cover 30%`.
  - `@view-transition` solo dentro de `@media (prefers-reduced-motion: no-preference)`, con fundido y desplazamiento corto en `::view-transition-old/new(root)`.
  - Mover el `scroll-behavior: smooth` también bajo `no-preference`.
  - Marcar con `.revelar` las cabeceras de sección existentes en `index.astro`, para que el test encuentre elementos.
- [ ] **Step 4: Run the tests and the whole suite**
  - Run: `npm test; npm run build; npm run test:e2e`
  - Expected: todo en verde.
  - Si axe marca contraste en secciones existentes, se ajustan los tokens, no el test.
- [ ] **Step 5: Commit**
  - `feat(diseño): tokens oscuros, tipografía editorial, transiciones de página y revelados`

### Task 2: Cabecera con menú a pantalla completa (popover)

**Files:**
- Modify: `src/components/Header.astro`, `src/layouts/Base.astro`
- Create: `tests/e2e/menu.spec.ts`

**Interfaces:**
- Produces:
  - `<button data-menu-boton popovertarget="menu-principal">` con nombre accesible "Menú".
  - `<div id="menu-principal" popover data-menu>` con los 3 enlaces y el enlace `tel:`.

- [ ] **Step 1: Write failing tests** en `menu.spec.ts`
  - `"el botón Menú abre el panel con las secciones y el teléfono"`: a 375×812 y a 1280×800, `getByRole('button', { name: 'Menú' })` se pulsa y `[data-menu]` pasa a visible. Dentro del panel aparecen `a[href="/servicio-tecnico/"]`, `/sobre-siyo/`, `/contacto/` y `a[href="tel:+34646491028"]`.
  - `"Esc cierra el menú y devuelve el foco al botón"`: se abre con teclado (focus + Enter) y luego se pulsa `Escape`. Resultado: `[data-menu]` oculto y `document.activeElement` con `data-menu-boton`.
  - `"en móvil no hay fila de enlaces con scroll horizontal"`: a 375px, `header nav[aria-label="Principal"]` está oculto.
- [ ] **Step 2: Run to verify fail**
  - Run: `npm run build; npx playwright test menu`
  - Expected: FAIL. No existe el botón "Menú".
- [ ] **Step 3: Implement**
  - En escritorio la fila de enlaces sigue visible; en móvil se oculta.
  - El botón (icono de dos líneas y texto "Menú") va en todas las anchuras.
  - El panel ocupa pantalla completa sobre `--color-noche`, con enlaces gigantes numerados (01–03), el teléfono y el WhatsApp. Al abrirse entra deslizándose con `:popover-open` y `@starting-style`, sin animación con *reduced motion*.
  - Dentro del panel hay un botón "Cerrar" (`popovertarget` + `popovertargetaction="hide"`).
  - La cabecera pasa a ser transparente sobre el hero oscuro: fondo `--color-noche` al 85% con `backdrop-filter`, logo en claro mediante `currentColor` o una variante. El contraste lo verifica axe.
- [ ] **Step 4: Run whole suite**
  - Run: `npm run build; npm run test:e2e`
  - Expected: verde, incluido el test `base.spec.ts` "header enlaza secciones".
- [ ] **Step 5: Commit**
  - `feat(diseño): menú a pantalla completa con popover nativo`

### Task 3: Portada — hero editorial, marquee y secciones numeradas

**Files:**
- Modify: `src/components/Hero.astro`, `src/pages/index.astro`, `src/components/ZonaServicio.astro`
- Create: `src/components/Marquee.astro`
- Test: `tests/e2e/portada.spec.ts` (se añaden tests)

**Interfaces:**
- Consumes: las clases y tokens de la Task 1.
- Produces:
  - `<Marquee items={string[]} />`, que pinta `[data-marquee]` con una pista visible y un duplicado `aria-hidden="true"`.
  - Hero con `[data-hero-foto]`.

- [ ] **Step 1: Write failing tests** en `portada.spec.ts`
  - `"el hero muestra una foto"`: `[data-hero-foto] img` visible, con `alt` no vacío.
  - `"el marquee lista los servicios una vez para lectores de pantalla"`:
    - `[data-marquee]` contiene "Reparación", "Mantenimiento" y "Venta".
    - Existe exactamente un descendiente `[aria-hidden="true"]` que duplica la pista.
  - `"con reduced motion el marquee no se mueve"`: con `reducedMotion: 'reduce'`, la pista tiene `animationName === 'none'`.
  - `"las secciones de la portada están numeradas"`: `.numero-seccion` existe 3 veces, con textos que empiezan por "01", "02" y "03".
- [ ] **Step 2: Run to verify fail**
  - Run: `npm run build; npx playwright test portada`
  - Expected: FAIL en los 4 tests nuevos.
- [ ] **Step 3: Implement**
  - **Hero `--color-noche`:**
    - `h1` con cada palabra en un `<span class="palabra">` con `animation-delay` escalonado vía `:nth-child` en CSS. Los espacios se mantienen como texto para que el `h1` conserve su contenido.
    - "La Rioja" en `.acento`.
    - Foto `gabinete-sillon-azul.jpg` con `.revelar-foto` (en el hero, revelado al cargar) y un *parallax* suave por `animation-timeline: scroll()` en `@supports`.
    - Se conservan los CTA y la línea de teléfono y WhatsApp.
    - Se elimina el panel de 3 tarjetas: su contenido pasa al marquee.
  - **Marquee:** con los items "Reparación", "Mantenimiento", "Venta e instalación", "Sillones", "Autoclaves", "Radiología", "Compresores", "Aspiración", "Instrumental rotatorio". Se pausa con `:hover` y `:focus-within`.
  - **Secciones numeradas:** `index.astro` con "01 / Servicio técnico", "02 / Venta" y "03 / Zona de servicio" (este último en `ZonaServicio`, recibido como prop opcional `numero?: string`).
  - **Venta:** foto con `.revelar-foto`.
- [ ] **Step 4: Run whole suite**
  - Run: `npm run build; npm run test:e2e`
  - Expected: verde, incluidos los CTA en el primer pantallazo a 375×812.
- [ ] **Step 5: Commit**
  - `feat(diseño): hero editorial, marquee de servicios y secciones numeradas`

### Task 4: Tarjetas apiladas con foto y transición de foto a la página del equipo

**Files:**
- Modify: `src/components/TiposEquipoGrid.astro`, `src/pages/servicio-tecnico/[slug].astro`, `src/pages/servicio-tecnico/index.astro`
- Create: `src/lib/transiciones.ts`, `src/scripts/transicion-foto.ts`, `tests/unit/transiciones.test.ts`
- Test: `tests/e2e/servicio-tecnico.spec.ts` (se añaden tests)

**Interfaces:**
- Produces:
  - `slugEquipoDesdeRuta(pathname: string): string | null`, que devuelve el slug de `/servicio-tecnico/<slug>/`. Devuelve `null` en el índice o en cualquier otra ruta.
  - `nombreTransicionFoto(slug: string): string`, que devuelve `` `foto-${slug}` ``.
  - Atributos `data-foto-tarjeta="<slug>"` en la foto de cada tarjeta, y `data-foto-equipo` (ya existe) en la cabecera de la página.

- [ ] **Step 1: Write failing unit tests** (`transiciones.test.ts`)
  - `slugEquipoDesdeRuta('/servicio-tecnico/autoclaves/') === 'autoclaves'`
  - `slugEquipoDesdeRuta('/servicio-tecnico/autoclaves') === 'autoclaves'`
  - `slugEquipoDesdeRuta('/servicio-tecnico/') === null`
  - `slugEquipoDesdeRuta('/contacto/') === null`
  - `slugEquipoDesdeRuta('/servicio-tecnico/a/b/') === null`
  - `nombreTransicionFoto('sillones-dentales') === 'foto-sillones-dentales'`
- [ ] **Step 2: Write failing e2e tests** en `servicio-tecnico.spec.ts`
  - `"cada tarjeta de equipo lleva su foto"`: en `/servicio-tecnico/` y en `/`, los 6 `[data-tipos-equipo] a` contienen un `img` visible y `[data-foto-tarjeta]` con el slug de su `href`.
  - `"cada tarjeta muestra su número"`: los textos `01` … `06` aparecen en orden.
- [ ] **Step 3: Run to verify fail**
  - Run: `npx vitest run tests/unit/transiciones.test.ts; npm run build; npx playwright test servicio-tecnico`
  - Expected: FAIL en ambos, porque el módulo no existe y no hay fotos en las tarjetas.
- [ ] **Step 4: Implement**
  - **Funciones puras** en `src/lib/transiciones.ts`.
  - **Tarjetas:** foto (`FotoConCredito`, sin crédito, lazy) con *zoom* al pasar el ratón, número grande, título y resumen.
  - **Apilado en escritorio (≥768px):** cada `li` lleva `position: sticky; top: calc(96px + n * 1.25rem)`. El desfase va por `:nth-child`, no con estilos en línea. En móvil, lista simple.
  - **Script `transicion-foto.ts`,** cargado con `<script>` en las dos páginas:
    - En `pageswap`, si el destino (`e.activation.entry.url`) es una página de equipo, asigna `viewTransitionName = nombreTransicionFoto(slug)` a `[data-foto-tarjeta="slug"]`.
    - En `pagereveal`, si la página actual es de equipo, asigna el mismo nombre a `[data-foto-equipo]`.
    - Limpia los nombres al terminar `e.viewTransition.finished`.
    - Si no existe `e.viewTransition`, no hace nada.
  - **Cabecera de `[slug].astro`:** la foto pasa a ancho completo, con el `h1` grande encima sobre `--color-noche`.
- [ ] **Step 5: Run whole suite**
  - Run: `npm test; npm run build; npm run test:e2e`
  - Expected: verde, incluidos los tests de CSP sin violaciones y `imagenes.spec.ts`.
- [ ] **Step 6: Commit**
  - `feat(diseño): tarjetas apiladas con foto y transición de foto a la página del equipo`

### Task 5: Cursor y botones magnéticos (solo escritorio)

**Files:**
- Create: `src/lib/magnetico.ts`, `src/scripts/cursor.ts`, `tests/unit/magnetico.test.ts`, `tests/e2e/cursor.spec.ts`
- Modify: `src/layouts/Base.astro`, `src/styles/global.css`

**Interfaces:**
- Produces: `desplazamientoMagnetico(puntero: {x:number,y:number}, caja: {left:number,top:number,width:number,height:number}, fuerza = 0.25, maximo = 10): {x:number,y:number}`. Devuelve la distancia del puntero al centro de la caja multiplicada por `fuerza`, con cada eje limitado a ±`maximo` px.

- [ ] **Step 1: Write failing unit tests**
  - Puntero en el centro: `{x:0,y:0}`.
  - Caja `{left:0,top:0,width:100,height:40}`, puntero `{x:70,y:20}`, fuerza 0.25: `{x:5,y:0}`.
  - Puntero muy lejos (`{x:1000,y:-1000}`): `{x:10,y:-10}`.
- [ ] **Step 2: Write failing e2e tests** en `cursor.spec.ts`
  - `"en escritorio con ratón aparece el cursor propio"`: a 1280×800, tras mover el ratón existe `[data-cursor]`, con `aria-hidden="true"` y `pointer-events: none`.
  - `"no hay cursor propio con reduced motion"`: `[data-cursor]` no existe.
  - `"no hay cursor propio en táctil"`: con `{ hasTouch: true, isMobile: true, viewport 375×812 }`, `[data-cursor]` no existe.
- [ ] **Step 3: Run to verify fail**
  - Run: `npx vitest run tests/unit/magnetico.test.ts; npm run build; npx playwright test cursor`
  - Expected: FAIL.
- [ ] **Step 4: Implement**
  - `cursor.ts` comprueba `matchMedia('(pointer: fine)')` y `(prefers-reduced-motion: no-preference)`; si no se cumplen, sale sin crear nada.
  - Crea un `div[data-cursor]` (círculo de 2rem con borde en acento) que sigue al puntero con `requestAnimationFrame` y `transform`.
  - Crece sobre `a, button`.
  - Mueve `.boton` según `desplazamientoMagnetico` y lo devuelve a su sitio al salir.
  - El cursor nativo no se oculta.
- [ ] **Step 5: Run whole suite**
  - Run: `npm test; npm run build; npm run test:e2e`
  - Expected: verde.
- [ ] **Step 6: Commit**
  - `feat(diseño): cursor propio y botones magnéticos en escritorio`

### Task 6: Verificación final

**Files:**
- Modify: `README.md` (sección "Diseño y movimiento": qué técnica usa cada efecto y cómo desactivarlo)

- [ ] **Step 1: Lighthouse móvil**
  - Run: `npm run preview` en segundo plano y `node scripts/lighthouse.mjs / /servicio-tecnico/autoclaves/`
  - Expected: Rendimiento ≥95 y 100 en el resto, en las dos rutas. Si la fuente de acento baja la nota de Rendimiento por debajo de 95, se quita (decisión ya prevista en el spec).
- [ ] **Step 2: Revisión visual**
  - Capturas a 1280×800 y 375×812 de `/`, `/servicio-tecnico/`, `/servicio-tecnico/autoclaves/` y `/contacto/`.
  - Se comprueban el apilado de tarjetas (Review Focus 5), el menú y la legibilidad.
- [ ] **Step 3: Suite completa**
  - Run: `npm test; npm run build; npm run test:e2e`
  - Expected: verde.
- [ ] **Step 4: Commit**
  - `docs: diseño y movimiento en el README`
