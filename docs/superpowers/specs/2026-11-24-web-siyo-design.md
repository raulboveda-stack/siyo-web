# Web SIYO Dental — Diseño

Fecha: 2026-11-24 · Estado: borrador pendiente de aprobación

## 1. Qué es y por qué

SIYO Dental es una empresa de Logroño (La Rioja) que da **servicio técnico, reparación y venta de equipos y aparatología dental** a clínicas y laboratorios. Hoy no tiene web: su Instagram (@siyo_dental, ~220 seguidores) enlaza a una tarjeta de visita de hihello.me.

La web tiene dos objetivos, en palabras del cliente:

1. **Que localicen a SIYO rápido**: aparecer arriba en Google (resultados y mapa) cuando un dentista o laboratorio de La Rioja y alrededores busque servicio técnico, reparación o equipos dentales.
2. **Que identifiquen a SIYO con asistencia y venta**: la web tiene que dejar claro en segundos que SIYO repara y que SIYO vende/instala equipos.

Contexto que lo hace alcanzable: en búsquedas de "servicio técnico dental Logroño" y similares no aparece ningún competidor local con una web sólida. El competidor local de referencia (serviunit.com) tiene un certificado HTTPS autofirmado, así que los navegadores muestran un aviso de seguridad al entrar.

El cliente quiere una web **más ambiciosa y moderna** que la de ese competidor.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Posicionamiento local en Google para servicio técnico y equipos dentales en La Rioja.
- Convertir visitas en contactos: llamada, WhatsApp o formulario de avería o presupuesto.
- Que el equipo de SIYO pueda añadir equipos, trabajos realizados y noticias sin programar.
- Carga muy rápida en móvil: Lighthouse ≥ 95 en Performance y SEO en móvil.

**No-objetivos**
- No hay tienda online, carrito, pagos ni precios públicos. **La venta es siempre por presupuesto a medida.**
- No hay área de clientes ni inicio de sesión para clínicas.
- No hay versión en otros idiomas (solo español).

**Anti-objetivos** (cosas que la harían fallar aunque funcione)
- Que parezca un depósito dental genérico o una tienda online.
- Fotos de banco de imágenes en lugar de trabajo real de SIYO.
- Que contactar cueste más de un toque en móvil.
- Un banner de cookies invasivo.
- Que SIYO dependa del programador para subir un trabajo nuevo.

## 3. Restricciones

- **Coste recurrente mínimo**: hosting y CMS gratuitos. Solo se paga el dominio.
- **Cumplimiento legal en España**: LSSI-CE y RGPD, con aviso legal, política de privacidad, política de cookies y casilla de consentimiento en los formularios.
- **Editores no técnicos**: el panel de edición tiene que poder usarse desde el navegador, sin Git ni terminal.
- **Mantenimiento**: lo hace el desarrollador (un solo desarrollador autónomo, entorno Windows).

## 4. Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| A. Web estática Astro | La más rápida, la mejor para SEO, hosting gratis y sin mantenimiento de seguridad | Cada cambio de contenido lo hace el desarrollador |
| B. WordPress + tema/constructor | SIYO edita solo, hay muchos plugins | Más lenta, hosting de pago, mantenimiento de plugins y seguridad, cuesta que quede moderna y rápida |
| **C. Astro + CMS basado en Git** ✅ | La velocidad y el SEO de A, y SIYO publica contenido desde un panel | Algo más de montaje inicial (autenticación del CMS) |

**Elegido: C.** Lo eligió el cliente porque SIYO actualizará la web en el día a día, y el contenido local fresco (trabajos realizados, equipos nuevos) es una palanca clave de posicionamiento.

## 5. Decisiones tomadas

### 5.1 Tecnología (decisión del desarrollador, aceptada)
- **Astro**, sitio estático, con *content collections* para el contenido editable.
- **CMS basado en Git**: Decap CMS o su sucesor compatible, Sveltia CMS. El contenido se guarda como Markdown/JSON en el repositorio.
- **Hosting**: Cloudflare Pages o Netlify, en el plan gratuito.

### 5.2 Identidad visual (sacada del Instagram actual)
- **Logo**: "siyo" en minúsculas dentro de un rectángulo redondeado gris antracita, con un trazo verde debajo y "dental" en pequeño. Hay que conseguir el logo en vectorial (SVG); si no existe, se redibuja.
- **Paleta**: verde salvia claro (fondos), gris antracita (texto, logo), blanco, y verde oscuro (uniforme) como color de acento y botones.
- **Tono**: técnico, cercano, local. Lema existente: "Reparación de equipos y aparatología dental".
- **Fotografía**: solo trabajo real de SIYO (autoclaves, sillones instalados, placas en reparación, técnicos con uniforme, escáner Rayscan Alpha Plus). Se usan las mejores fotos del Instagram, retocadas. Más adelante se recomienda una sesión de fotos del taller y del equipo.

### 5.3 Estructura del sitio

```
/                         Inicio
/servicio-tecnico/        Servicio técnico (visión general + cómo funciona)
/servicio-tecnico/<tipo>/ Una página por tipo de equipo (sillones, autoclaves,
                          rayos X / radiología, compresores, aspiración,
                          instrumental rotatorio…)               [CMS]
/equipos/                 Catálogo por categorías                 [CMS]
/equipos/<equipo>/        Ficha de equipo + "Pedir presupuesto"    [CMS]
/trabajos/                Trabajos realizados (galería/listado)   [CMS]
/trabajos/<trabajo>/      Ficha: qué equipo, qué se hizo, dónde, fotos [CMS]
/sobre-siyo/              Quiénes somos, equipo, marcas, zona de servicio
/contacto/                Formulario, teléfono, WhatsApp, mapa, horario
/aviso-legal/ /privacidad/ /cookies/
```

### 5.4 Portada

```
┌──────────────────────────────────────────────────┐
│ [logo siyo]  Servicio técnico · Equipos ·        │
│              Trabajos · Sobre SIYO · Contacto    │
├──────────────────────────────────────────────────┤
│ Servicio técnico y equipamiento dental           │
│ en La Rioja                                      │
│ [ Tengo una avería ]   [ Equipar mi clínica ]    │
│ ☎ Llamar · WhatsApp · (promesa de respuesta)     │
├──────────────────────────────────────────────────┤
│ Qué reparamos (tipos de equipo, con iconos)      │
├──────────────────────────────────────────────────┤
│ Equipos destacados (desde el CMS)                │
├──────────────────────────────────────────────────┤
│ Trabajos recientes (desde el CMS, fotos reales)  │
├──────────────────────────────────────────────────┤
│ Marcas · Zona de servicio · Reseñas de Google    │
├──────────────────────────────────────────────────┤
│ Pie: datos de contacto, NAP, horario, legales    │
└──────────────────────────────────────────────────┘
```

- Los dos botones principales separan los dos caminos: **asistencia** ("Tengo una avería") y **venta** ("Equipar mi clínica").
- En móvil hay una barra fija abajo con **Llamar** y **WhatsApp**.

### 5.5 Conversión: formularios y contacto
- **Formulario de avería**: nombre de la clínica, persona de contacto, teléfono, email, población, tipo de equipo, marca/modelo, descripción del fallo, urgencia, fotos opcionales y consentimiento RGPD.
- **Formulario de presupuesto**: los mismos datos de contacto, más el equipo de interés (se rellena solo si se viene desde una ficha), un comentario y el consentimiento RGPD.
- Al enviar, llega un email a SIYO y se ve una página de agradecimiento.
- Hay que tener protección anti-spam.
- Los enlaces de WhatsApp llevan un mensaje ya escrito según la página (por ejemplo, el nombre del equipo).

### 5.6 SEO local
- Datos de empresa (NAP: nombre, dirección y teléfono) idénticos en la web, Google Business Profile e Instagram.
- Datos estructurados schema.org: `LocalBusiness` (subtipo adecuado) con `areaServed`; `Product` en las fichas de equipo (sin precio); `BreadcrumbList`.
- Título, meta descripción y H1 únicos por página, orientados a búsquedas reales ("servicio técnico sillón dental Logroño", "reparación autoclave La Rioja"…).
- Sitemap XML, robots.txt, URLs limpias en español, imágenes optimizadas (AVIF/WebP) con texto alternativo descriptivo.
- **Zona de servicio**: se menciona en "Sobre SIYO" y en el contenido. No se crean páginas casi duplicadas por cada localidad (Google las penaliza). Cada trabajo realizado indica la localidad, lo que genera señales locales reales.
- **Fuera de la web, pero parte del entregable**: dejar lista la ficha de Google Business Profile (categorías, fotos, enlace a la web) y cambiar el enlace del Instagram a la web.

### 5.7 Analítica y cookies
- Analítica sin cookies (Cloudflare Web Analytics o similar), para no necesitar banner de consentimiento.
- No se usan cookies de terceros. El mapa se carga solo si el usuario hace clic ("Ver mapa") o se usa una imagen estática con enlace a Google Maps.

### 5.8 Panel de edición (CMS)
SIYO podrá crear y editar:
- **Equipos**: nombre, categoría, marca, fotos, descripción, características (lista) y destacado sí/no.
- **Trabajos realizados**: título, fecha, localidad, tipo de equipo, fotos y texto breve.
- **Tipos de equipo del servicio técnico**: texto e imagen.
- **Datos generales**: teléfono, WhatsApp, email, dirección, horario y marcas (con logo).

Las fotos subidas se optimizan automáticamente al compilar.

### 5.9 Decisiones tomadas tras la revisión (decisión del desarrollador, corregibles)
- **Reseñas**: se introducen a mano desde el CMS (texto, autor/clínica, estrellas, enlace a Google). No se usa la API de Google Places (coste y cookies). Si no hay reseñas, la sección se oculta.
- **Acceso al CMS**: los editores de SIYO **no** necesitan cuenta de GitHub. Entran con email y contraseña mediante un servicio intermedio gratuito (por ejemplo, DecapBridge), porque Netlify Identity ya no se mantiene.
- **Estado del equipo**: las fichas tienen un campo opcional `estado` (nuevo / reacondicionado), que se mapea a `itemCondition` en schema.org.
- **Marcas**: no se usan frases como "servicio técnico oficial" ni logos de marca como aval sin confirmación expresa de SIYO. Por defecto se dice "trabajamos con" o "reparamos equipos de".
- **Trabajos realizados**: por defecto se publica solo la localidad. El campo "clínica" es opcional y solo se rellena con consentimiento escrito de la clínica. Las fotos no deben mostrar pacientes ni datos personales.
- **Lanzamiento por fases**:
  - **Fase 1**: portada, servicio técnico (con sus páginas por tipo de equipo), contacto, sobre SIYO, legales, formularios y SEO base.
  - **Fase 2**: catálogo de equipos, trabajos realizados y CMS completo.

## 6. Lo que se deja al desarrollador
- Si se usa Decap o Sveltia, y cómo se resuelve la autenticación (por ejemplo, GitHub OAuth mediante un proxy en Cloudflare Workers), cumpliendo dos condiciones: gratis y que el editor no técnico entre con usuario y contraseña desde el navegador.
- Cloudflare Pages o Netlify.
- El servicio que envía los formularios (función serverless con un proveedor de email, o un servicio de formularios), cumpliendo tres condiciones: gratis o casi, email a SIYO y anti-spam.
- CSS: Tailwind o CSS propio.
- Tipografías, siempre alojadas en el propio sitio y no en Google Fonts (por RGPD).
- Animaciones y microinteracciones, discretas y respetando `prefers-reduced-motion`.
- Estructura del repositorio y tests.

## 7. Datos pendientes de SIYO
Se necesitan antes del lanzamiento, pero no bloquean empezar a construir:
- Teléfono, WhatsApp, email, dirección exacta y horario.
- Logo en vectorial.
- Lista de servicios y tipos de equipo que atienden; marcas que distribuyen y marcas que reparan; si son distribuidor o servicio técnico **oficial** de alguna marca.
- Si venden equipos reacondicionados.
- Reseñas existentes (si las hay).
- Zona de servicio (¿solo La Rioja? ¿Navarra, Álava, Burgos, Soria?).
- Equipos iniciales para el catálogo, con fotos.
- Datos fiscales para el aviso legal (razón social, CIF, domicilio).
- Dominio.

**Decisiones pendientes del cliente (no bloquean el desarrollo):**
- ¿Atiende en un local o solo se desplaza? Determina si la dirección es pública (NAP, schema `address`, mapa). Se deja como dato configurable en el CMS.
- ~~¿Existe ficha de Google Business Profile?~~ **Sí existe** (comprobado el 2026-11-24): "Siyo dental", C. Sta. Isabel, 4, 26002 Logroño, tel. 646 49 10 28, 6 fotos. Problemas detectados:
  - La categoría es "Servicio de urgencias dentales", que la asocia a urgencias de pacientes, no a servicio técnico. Hay que cambiarla a una de tipo "servicio de reparación de equipos" o "proveedor de suministros dentales" (verificar las categorías disponibles).
  - No tiene sitio web.
  - No aparecen horario ni reseñas (la vista sin sesión es limitada, así que hay que confirmarlo desde la cuenta del titular).
  - Hay que confirmar con SIYO quién es el titular de la ficha.
- ¿Quién escribe los textos? Mientras tanto se usan textos provisionales marcados como tales.
- Titularidad de las cuentas (dominio, hosting, repositorio, Google). Se desarrolla en local; el despliegue espera a esta respuesta.
