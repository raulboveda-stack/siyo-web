import { validarFormulario, type DatosFormulario, type Motivo } from '../../src/lib/formulario';

export interface Env {
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  EMAIL_DESTINO: string;
  EMAIL_REMITENTE: string;
  /** Opcional: hostname que debe devolver Turnstile (por defecto, el de la petición). */
  TURNSTILE_HOSTNAME?: string;
}

interface Contexto {
  request: Request;
  env: Env;
}

type CodigoError = 'turnstile' | 'validacion' | 'envio';

const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const RESEND_URL = 'https://api.resend.com/emails';
const TAMANO_MAXIMO = 6 * 1024 * 1024;
const TIMEOUT_MS = 8000;

function redirigir(ruta: string): Response {
  return new Response(null, { status: 303, headers: { Location: ruta, 'Cache-Control': 'no-store' } });
}

function redirigirError(motivo: Motivo | null, codigo: CodigoError): Response {
  const params = new URLSearchParams();
  if (motivo) params.set('motivo', motivo);
  params.set('error', codigo);
  return redirigir(`/contacto/?${params}`);
}

function motivoSeguro(valor: unknown): Motivo | null {
  return valor === 'averia' || valor === 'presupuesto' ? valor : null;
}

/** Defensa CSRF: la petición tiene que venir de nuestro propio origen. */
function mismoOrigen(request: Request): boolean {
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return false;
  const origen = request.headers.get('Origin');
  if (origen) return origen === new URL(request.url).origin;
  return request.headers.get('Sec-Fetch-Site') === 'same-origin';
}

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Quita saltos de línea y caracteres de control: evita inyección de cabeceras de email. */
export function enUnaLinea(texto: string): string {
  return texto.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
}

/**
 * Detecta el tipo real por su firma (magic bytes); el tipo y el nombre que envía
 * el navegador no son fiables. Devuelve la extensión que se usará en el adjunto.
 */
export function extensionImagen(bytes: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  const empieza = (...firma: number[]) => firma.every((b, i) => bytes[i] === b);
  const ascii = (desde: number, texto: string) => [...texto].every((c, i) => bytes[desde + i] === c.charCodeAt(0));
  if (empieza(0xff, 0xd8, 0xff)) return 'jpg';
  if (empieza(0x89, 0x50, 0x4e, 0x47)) return 'png';
  if (ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'webp';
  return null;
}

function aBase64(bytes: Uint8Array): string {
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binario);
}

async function verificarTurnstile(token: string, request: Request, env: Env): Promise<boolean> {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const res = await fetch(TURNSTILE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET,
      response: token,
      remoteip: request.headers.get('CF-Connecting-IP') ?? undefined,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Siteverify puede responder 4xx con JSON de códigos de error: se lee igualmente para diagnosticar.
  const datos = ((await res.json().catch(() => ({}))) ?? {}) as { success?: boolean; hostname?: string; 'error-codes'?: string[] };
  if (!res.ok) {
    const codigos = datos['error-codes'] ?? [];
    // Para diagnosticar un secreto mal pegado: solo su longitud y si lleva espacios, nunca el valor.
    const pistaSecreto = codigos.includes('invalid-input-secret')
      ? ` longitud_secreto=${env.TURNSTILE_SECRET.length} espacios=${/\s/.test(env.TURNSTILE_SECRET) ? 'si' : 'no'}`
      : '';
    console.error(`[formulario] Turnstile respondió ${res.status} codigos=${codigos.join(',') || '-'}${pistaSecreto}`);
    return false;
  }
  const esperado = env.TURNSTILE_HOSTNAME || new URL(request.url).hostname;
  const valido = datos.success === true && datos.hostname === esperado;
  if (!valido) {
    // Solo diagnóstico técnico: códigos de error y dominios, nunca datos del formulario ni el secreto.
    console.error(
      `[formulario] Turnstile rechazado: success=${datos.success} codigos=${(datos['error-codes'] ?? []).join(',') || '-'} hostname=${datos.hostname ?? '-'} esperado=${esperado}`,
    );
  }
  return valido;
}

function construirEmail(d: DatosFormulario): { asunto: string; html: string } {
  const asunto = enUnaLinea(
    d.motivo === 'averia' ? `[Avería] ${d.clinica} – ${d.tipoEquipo}` : `[Presupuesto] ${d.clinica}`,
  );
  const filas: [string, string | undefined][] = [
    ['Motivo', d.motivo === 'averia' ? 'Avería' : 'Presupuesto'],
    ['Clínica', d.clinica],
    ['Contacto', d.contacto],
    ['Teléfono', d.telefono],
    ['Email', d.email],
    ['Población', d.poblacion],
    ['Tipo de equipo', d.tipoEquipo],
    ['Marca y modelo', d.marcaModelo],
    ['Urgencia', d.motivo === 'averia' ? d.urgencia : undefined],
  ];
  const tabla = filas
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><th align="left">${escaparHtml(k)}</th><td>${escaparHtml(v!)}</td></tr>`)
    .join('');
  const html = `<h2>${escaparHtml(asunto)}</h2><table cellpadding="6">${tabla}</table><h3>Mensaje</h3><p style="white-space:pre-wrap">${escaparHtml(d.mensaje)}</p>`;
  return { asunto, html };
}

export async function onRequestPost({ request, env }: Contexto): Promise<Response> {
  let motivo: Motivo | null = null;
  try {
    if (!mismoOrigen(request)) return redirigirError(null, 'validacion');
    if (Number(request.headers.get('Content-Length') ?? 0) > TAMANO_MAXIMO) return redirigirError(null, 'validacion');

    const fd = await request.formData();
    const texto = (k: string) => {
      const v = fd.get(k);
      return typeof v === 'string' ? v.trim() : '';
    };
    motivo = motivoSeguro(texto('motivo'));

    const datos: DatosFormulario = {
      motivo: texto('motivo') as Motivo,
      clinica: enUnaLinea(texto('clinica')),
      contacto: enUnaLinea(texto('contacto')),
      telefono: enUnaLinea(texto('telefono')),
      email: enUnaLinea(texto('email')),
      poblacion: enUnaLinea(texto('poblacion')),
      tipoEquipo: enUnaLinea(texto('tipoEquipo')) || undefined,
      marcaModelo: enUnaLinea(texto('marcaModelo')) || undefined,
      mensaje: texto('mensaje'),
      urgencia: (texto('urgencia') || undefined) as DatosFormulario['urgencia'],
      consentimiento: texto('consentimiento') === 'si',
      web: texto('referencia_interna'), // honeypot: nombre poco atractivo para el autocompletado
    };

    // Honeypot: fingimos éxito para no dar pistas al bot.
    if (datos.web) return redirigir(`/gracias/?motivo=${motivo ?? 'averia'}`);

    const fotos = fd.getAll('fotos').filter((f): f is File => typeof f !== 'string' && f.size > 0);

    const humano = await verificarTurnstile(texto('cf-turnstile-response'), request, env);
    if (!humano) return redirigirError(motivo, 'turnstile');

    const { ok } = validarFormulario(datos, fotos);
    if (!ok || !motivo) return redirigirError(motivo, 'validacion');

    const adjuntos: { filename: string; content: string }[] = [];
    for (const [i, foto] of fotos.entries()) {
      const bytes = new Uint8Array(await foto.arrayBuffer());
      const extension = extensionImagen(bytes);
      if (!extension) return redirigirError(motivo, 'validacion');
      // El nombre se construye con el tipo detectado: nunca con la extensión del cliente.
      adjuntos.push({ filename: `foto-${i + 1}.${extension}`, content: aBase64(bytes) });
    }

    const { asunto, html } = construirEmail(datos);
    const envio = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_REMITENTE,
        to: [env.EMAIL_DESTINO],
        reply_to: datos.email,
        subject: asunto,
        html,
        ...(adjuntos.length ? { attachments: adjuntos } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!envio.ok) {
      console.error(`[formulario] Resend respondió ${envio.status}`);
      return redirigirError(motivo, 'envio');
    }

    return redirigir(`/gracias/?motivo=${motivo}`);
  } catch (error) {
    // Solo el tipo de error: nunca datos del formulario.
    console.error(`[formulario] error inesperado: ${error instanceof Error ? error.name : typeof error}`);
    return redirigirError(motivo, 'envio');
  }
}
