# Rediseño "Nivel B — Editorial animado" · Diseño

Fecha: 2026-11-25 · Punto de partida: etiqueta Git `v0-base` (commit 2b1a5c5).

## Intención

El cliente quiere que la web de SIYO tenga el estilo, la navegación y las transiciones de imagen de las webs más premiadas de 2025-2026, sin perder sus objetivos de fondo:

- que una clínica de La Rioja **encuentre a SIYO rápido**;
- que la identifique con **asistencia técnica y venta**;
- que **llame, escriba por WhatsApp o pida presupuesto a medida**.

### Referencias (investigación del 2026-11-25)

- **Awwwards, web del año 2025:** Lando Norris (OFF+BRAND).
  - Titulares enormes en movimiento continuo y firma animada al hacer scroll.
  - Fondo oscuro con un solo acento muy vivo (lima).
  - Menú a pantalla completa.
- **Awwwards, webs del mes de 2026:** Floema, ERA Residence, Oryzo AI (Lusion), Santioni Spirits (Active Theory) y otras.
  - Imágenes que se revelan con máscara al hacer scroll.
  - Tipografía editorial a gran escala sobre fondos de un solo color.
  - Transiciones suaves entre páginas.
  - Cursor y efectos de *hover* propios.
- **Webby 2026, mejor diseño visual y funcional:** FOLLOW.ART. Prima la claridad.

## Enfoques considerados

| Enfoque | Qué es | Coste | Decisión |
|---|---|---|---|
| A. Retoque | Transiciones de página y apariciones al hacer scroll sobre la maquetación actual | Bajo | No: no se percibe como web "de premio" |
| **B. Editorial animado** | Lenguaje visual de las premiadas (escala, máscaras, *marquee*, transiciones entre páginas, menú a pantalla completa) hecho con CSS nativo y JS mínimo | Medio | **Elegido por el cliente** |
| C. Inmersivo | B + 3D/WebGL y *shaders* de distorsión | Alto; peor rendimiento móvil; necesita modelo 3D | No: distrae de la llamada |

## Objetivos

1. Portada de alto impacto con **tipografía editorial a gran escala** y una foto que se revela con máscara.
2. **Transiciones entre páginas** nativas. La foto de una tarjeta de equipo se transforma en la cabecera de su página.
3. **Revelado de imágenes y titulares al hacer scroll.**
4. **Franja en movimiento continuo** (*marquee*) con los servicios.
5. **Tarjetas de equipo apiladas** al hacer scroll (*sticky stack*), con foto, número y título.
6. **Menú a pantalla completa** con enlaces grandes y el teléfono destacado.
7. **Microinteracciones solo en escritorio:** cursor propio y botones que se acercan al cursor (efecto "magnético").
8. **Paleta oscura** (antracita y verde muy oscuro) con el verde SIYO claro como único acento. Se alterna con secciones claras en salvia.

## No objetivos

- 3D, WebGL, *shaders* y vídeo de fondo.
- Pantalla de carga (*preloader*).
- *Smooth scroll* por JavaScript (Lenis y similares): el scroll sigue siendo el nativo.
- Cambiar contenidos, rutas, SEO, formulario o *backend*.

## Anti-objetivos (fracaso aunque "funcione")

- Que llamar sea más lento. La barra de "Llamar / WhatsApp" del móvil sigue siempre visible y el teléfono sigue en la cabecera de escritorio.
- Lighthouse móvil por debajo de 95 en Rendimiento, o de 100 en Accesibilidad, Buenas prácticas y SEO.
- Relajar la CSP (`unsafe-inline`, CDNs nuevas) o añadir dependencias en tiempo de ejecución.
- Contenido invisible si falla una animación o el navegador no la soporta: el estado por defecto es **visible**.
- Movimiento para quien pide `prefers-reduced-motion: reduce`. Para esa persona todo queda estático e inmediato.
- Contraste de texto inferior a WCAG AA.

## Restricciones

- Astro 7.4.13, estático, sin librerías nuevas de ejecución. Como dependencia de desarrollo solo se admite `@axe-core/playwright` (decisión mía, para auditar contraste y accesibilidad en e2e).
- CSP por *hashes* intacta. No se pueden usar atributos `style="…"`; el CSS dinámico se aplica desde scripts de módulo vía CSSOM (`el.style.setProperty`), que la CSP permite.
- Navegadores sin soporte de la función (por ejemplo, Firefox sin `animation-timeline` o sin transiciones entre documentos) ven la web completa sin ese efecto. Es mejora progresiva.
- Los 70 tests unitarios y 52 e2e actuales siguen en verde. Si un test e2e depende de algo que cambia de forma legítima (por ejemplo, el menú), se adapta.

## Cómo se construye (decidido)

| Pieza | Técnica |
|---|---|
| Transiciones entre páginas | CSS `@view-transition { navigation: auto; }` (entre documentos, sin JS) + fundido/desplazamiento por defecto. La foto de la tarjeta se transforma en la cabecera: un script de módulo usa los eventos `pageswap`/`pagereveal` para asignar `view-transition-name` por CSSOM solo a la tarjeta pulsada y a la cabecera de destino |
| Revelados al hacer scroll | `animation-timeline: view()` dentro de `@supports`: `clip-path: inset()` para las fotos y desplazamiento + opacidad para los titulares. Sin soporte: visible directamente |
| Portada | Titular a pantalla casi completa; las palabras entran escalonadas solo con CSS (`animation-delay` por palabra). Foto `gabinete-sillon-azul.jpg` con revelado por máscara y *parallax* suave por scroll. Se mantienen los CTA "Tengo una avería" y "Equipar mi clínica" y el teléfono |
| *Marquee* | CSS `@keyframes` con el contenido duplicado y marcado `aria-hidden`. Se pausa al pasar el ratón o al enfocar. Con `reduced-motion` queda estático |
| Tarjetas apiladas | `position: sticky` con `top` escalonado; número grande 01–06; la foto se amplía al pasar el ratón. En móvil, lista normal sin apilado |
| Menú | API `popover` nativa (`<button popovertarget>`): pantalla completa, sin JS, Esc para cerrar y foco gestionado por el navegador. Sustituye a la fila de enlaces desplazable en móvil; en escritorio se mantienen los enlaces visibles y el botón abre el mismo panel |
| Cursor y botones magnéticos | Un script de módulo pequeño (<2 KB) que solo se activa con `(pointer: fine)` y sin `reduced-motion`. El cursor nativo no se oculta: se añade un círculo que lo sigue |
| Números de sección | "01 / Servicio técnico", "02 / Venta", "03 / Zona" en tipografía grande y fina |
| Paleta | Tokens nuevos: `--color-noche` (fondo oscuro verdoso), `--color-tinta` (texto claro) y `--color-acento` (verde SIYO claro con más saturación). Los valores exactos los fija el constructor comprobando AA con axe |
| Tipografía | Manrope variable a escala grande (`clamp` hasta ~9rem en la portada), con *tracking* negativo. Decisión mía: un acento en cursiva serif para una palabra por titular con **Instrument Serif** (OFL, autoalojada vía `@fontsource`), como hacen las editoriales premiadas. Si penaliza Lighthouse, se elimina |

## Páginas afectadas

- **Global:** tokens, tipografía, cabecera, menú, pie y transiciones.
- **Portada:** todas sus secciones.
- **`/servicio-tecnico/` y `/servicio-tecnico/[slug]/`:** cabecera con foto a sangre (destino de la transformación), revelados y tarjetas.
- **`/sobre-siyo/`, `/contacto/`, legales, `/gracias/`, 404:** heredan estilos globales y transiciones. El formulario queda sobre fondo claro por legibilidad.

## Verificación

- **Pruebas e2e nuevas:**
  - El menú `popover` se abre y se cierra con teclado y con Esc, y tiene nombre accesible.
  - Con `reducedMotion: 'reduce'` no hay animaciones activas en el *marquee* ni en los revelados.
  - El contenido es visible sin soporte de `animation-timeline`.
  - Existe la regla `@view-transition`.
  - axe sin violaciones (contraste incluido) en `/`, `/servicio-tecnico/`, una página de equipo y `/contacto/`.
- **Se mantienen:** el test de CSP sin violaciones y el resto de la suite.
- **Lighthouse móvil:** `/` y una página de equipo con Rendimiento ≥95 y 100 en el resto de categorías.
- **Revisión visual:** capturas en escritorio y móvil.

## Qué queda a criterio del constructor

Valores exactos de color (dentro de AA), duraciones y curvas de animación, tamaños tipográficos y el orden de los commits.
