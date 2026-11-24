# Web SIYO Dental: comparativa con webs de referencia y lista de mejoras

Fecha: 2026-11-24 · Base: fase 1 de la web (rama `feature/fase-1`)

## 1. Webs analizadas

| Web | Tipo | Qué hace bien | Qué hace mal |
|---|---|---|---|
| [Uptime Health](https://www.uptimehealth.com/service) (EE. UU.) | Servicio técnico dental nacional | Separa **reparación en clínica** y **en taller** (con envío y seguimiento). Muestra cifras de confianza (reparaciones/año, centros) y logos de marcas atendidas. Garantía de 6 meses. | Mezcla la reparación con software y suscripciones. Da cifras sin fuente. |
| [Benco Dental](https://benco.com/equipment/services/service-parts-and-repairs) (EE. UU.) | Distribuidor con servicio técnico | Teléfono de urgencias en el hero. **Plazos y garantías concretos** (90 días, 5 días laborables, 24 h en piezas de mano). Lista de reparaciones frecuentes y PDF de precios descargable. | Formulario de muchos pasos, excesivo para una clínica pequeña. |
| [Dentaltix – Reparaciones](https://www.dentaltix.com/es/reparaciones) (España) | Depósito online con reparaciones | **Flujo en 5 pasos numerados**. *Presupuesto sin compromiso, si no lo aceptas solo pagas el envío*. Pide fotos o vídeo por WhatsApp antes. Diagnóstico en 72 h. FAQ de 8 preguntas. | Sin teléfono ni WhatsApp en la cabecera. Solo atiende la Península. No es local. |
| [Serviunit](https://serviunit.com/) (competidor local) | Servicio técnico local | Es competencia directa en La Rioja. | Certificado HTTPS no válido: los navegadores muestran un aviso de seguridad y no se pudo analizar. |

Henry Schein UK y DuraPro no se pudieron leer: uno devolvió solo la navegación y el otro bloquea el acceso automático.

## 2. Dónde está SIYO hoy (fase 1)

| Patrón de las webs de referencia | SIYO fase 1 |
|---|---|
| Teléfono y WhatsApp siempre visibles | ✅ Cabecera y barra fija en móvil (mejor que Dentaltix) |
| Dos caminos claros: avería y compra | ✅ "Tengo una avería" / "Equipar mi clínica" |
| Una página por tipo de equipo (SEO) | ✅ 6 páginas |
| Formulario corto con fotos | ✅ Con recuperación de datos si falla |
| Velocidad y seguridad | ✅ Lighthouse 100, cabeceras y CSP (por encima de todas las referencias) |
| Flujo numerado con expectativas | 🟡 Solo en /servicio-tecnico/, no en la portada |
| Plazos concretos (respuesta, diagnóstico) | ❌ Falta (necesita datos de SIYO) |
| Garantía explícita | ❌ Falta (necesita datos de SIYO) |
| Presupuesto sin compromiso explicado | 🟡 Se menciona, pero sin condiciones |
| Clínica frente a taller (con o sin recogida) | 🟡 Se menciona, pero sin explicar |
| Cifras propias (años, clínicas, reparaciones) | ❌ Falta (necesita datos de SIYO) |
| Marcas atendidas con logos | ❌ Falta (lista pendiente de SIYO) |
| Reseñas | ❌ La ficha de Google no tiene reseñas visibles |
| Fotos reales | ❌ Sin fotos todavía |
| FAQ | ❌ Falta |
| Contenido de mantenimiento (guías, blog) | ❌ Falta |
| Plan de mantenimiento como servicio | ❌ Falta |

## 3. Lista de mejoras propuestas

### Prioridad alta (mayor impacto en contactos y en Google)

1. **Fotos reales de SIYO.** Las del Instagram son de su trabajo y pertenecen a SIYO: autoclave, sillones instalados, placas en reparación, técnico con uniforme, Rayscan. Hay que pedir los originales en alta calidad y su permiso, y usarlas en la portada, en cada tipo de equipo y en "Trabajos". Es el punto que más diferencia a SIYO de una web genérica.
2. **Promesas concretas en el hero y en cada servicio.** Por ejemplo: "Te respondemos el mismo día laborable", "Diagnóstico en X h", "Garantía de X meses en reparaciones", "Presupuesto sin compromiso". *Las cifras las tiene que confirmar SIYO.*
3. **Flujo "Cómo trabajamos" en 4 pasos en la portada**, con iconos: avisas (foto o vídeo por WhatsApp), diagnóstico y presupuesto, reparación en clínica o en taller, garantía y mantenimiento.
4. **Bloque de confianza:** cifras propias (años, clínicas atendidas, reparaciones al año), marcas atendidas y reseñas de Google. Empezar ya a **pedir reseñas** a las clínicas clientes, porque también hacen subir la ficha en el mapa.
5. **"Envíanos una foto o un vídeo de la avería por WhatsApp"** como CTA destacado (lo hace Dentaltix). Es lo más rápido para el técnico y para la clínica.
6. **FAQ** general y por tipo de equipo, con datos estructurados `FAQPage`. Preguntas como "¿Reparáis en la clínica?", "¿Cuánto tarda?", "¿Qué pasa si no compensa reparar?", "¿Trabajáis con mi marca?" o "¿Dais servicio fuera de Logroño?".

### Prioridad media

7. **Página "Mantenimiento preventivo"** con un plan anual por clínica: revisión de autoclave, compresor, aspiración y sillones. Es ingreso recurrente para SIYO y una búsqueda con poca competencia local.
8. **"Clínica o taller"** explicado: qué se repara en la consulta, qué se lleva al taller y si hay recogida, con plazos.
9. **Guías y blog de mantenimiento**: "Checklist mensual del autoclave", "Por qué pierde fuerza la aspiración", "Cada cuánto purgar el compresor". Atraen búsquedas y demuestran conocimiento técnico.
10. **Recurso descargable**, por ejemplo una checklist de mantenimiento en PDF, a cambio del email (opcional, con consentimiento).
11. **Fase 2 del plan:** catálogo de equipos con "Pedir presupuesto" (incluidos reacondicionados, si SIYO los vende), trabajos realizados con antes y después, y panel de edición.

### Prioridad baja / técnicas (pendientes de la revisión de código)

12. Datos estructurados: subtipo de negocio más preciso, `sameAs` con la ficha real de Google e imagen para compartir (`og:image`) en cada página.
13. Política de privacidad completa al cerrar textos legales: transferencias internacionales (Cloudflare, Resend), Google Maps y plazo de conservación.
14. En el email que recibe SIYO, mostrar el nombre del equipo en lugar del identificador técnico (`sillones-dentales`).
15. Límite de tamaño también para peticiones sin `Content-Length` (hoy lo cubre la regla WAF).
16. Alinear el texto de las páginas de tipo de equipo con su cabecera.

## 4. Logo

- Encontrada una versión de **1024×1024 px** en la tarjeta digital de SIYO (hihello). La de Instagram es de unos 150 px.
- Esa imagen es un JPG con fondo blanco y la franja de contacto, así que no sirve tal cual para la web. Se ha **redibujado en vectorial (SVG)**, fiel al original:
  - `src/assets/logo-siyo.svg`: versión compacta para la cabecera.
  - `public/logo-siyo-completo.svg`: con el lema "Reparación de equipos y aparatología dental".
  - `public/favicon.svg`: la "y" con raíz dentro de un marco, legible a 16 px.
- **Recomendación:** pedir a SIYO el archivo original de su diseñador (AI, SVG o PDF) y sustituir el redibujo. Hasta entonces, el redibujo es provisional.

## 5. Imágenes de uso libre

Pinterest y las webs de otras empresas **no** son fuentes válidas: casi todo lo que hay está protegido por derechos de autor. Se proponen bancos con licencia que permite uso comercial (hay que verificar la licencia de cada foto al descargarla; las marcadas como Unsplash+ son de pago):

| Uso propuesto | Imagen | Fuente / licencia |
|---|---|---|
| Venta / equipar clínica | Gabinete dental con sillón azul y equipamiento | [Unsplash (Ozkan Guner)](https://unsplash.com/photos/a-dental-room-with-a-blue-chair-and-dental-equipment-AQG6C_xYEpA) · Unsplash License |
| Sillones dentales | Sillón con instrumental | [Unsplash (Kateryna Hliznitsova)](https://unsplash.com/photos/a-dentists-chair-with-dental-tools-in-it-8jef8QjNjuY) · Unsplash License |
| Portada / venta | Gabinete moderno | [Pexels 305565](https://pexels.com/photo/305565) · Licencia Pexels |
| Servicio técnico (genérica) | Manos montando una placa con destornillador en taller | [Unsplash](https://unsplash.com/photos/closeup-shot-of-unrecognizable-man-assembling-circuit-board-using-screwdriver-and-different-tools-on-table-in-workshop-iXzMwt9xATM) · verificar si es gratuita o Unsplash+ |
| Esterilización | Técnico cargando instrumental en un esterilizador | [U.S. Air Force, Barksdale](https://www.barksdale.af.mil/News/Photos/igphoto/2001325352/) · dominio público (verificar condiciones) |

No se ha encontrado ninguna foto libre y buena de un **autoclave** ni de un **técnico reparando un equipo dental**: las que hay son de pago (Alamy, Adobe Stock, Photodune). Para esas, las fotos reales de SIYO son la mejor opción y la más creíble.

## 6. Datos nuevos confirmados

- Email: **info@siyodental.com** (tarjeta de SIYO). Ya está en la web.
- Técnico: David Rodríguez Borges (tarjeta de SIYO).
- El dominio `siyodental.com` responde (HTTP 403), así que probablemente ya está registrado. Hay que confirmar con SIYO quién lo gestiona.
