import { validarFormulario, type DatosFormulario, type Motivo } from '../../src/lib/formulario';

export interface Env {
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  EMAIL_DESTINO: string;
  EMAIL_REMITENTE: string;
}

interface Contexto {
  request: Request;
  env: Env;
}

type CodigoError = 'turnstile' | 'validacion' | 'envio';

const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const RESEND_URL = 'https://api.resend.com/emails';

function redirigir(ruta: string): Response {
  return new Response(null, { status: 303, headers: { Location: ruta } });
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

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function aBase64(bytes: Uint8Array): string {
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binario);
}

async function verificarTurnstile(token: string, ip: string | null, env: Env): Promise<boolean> {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const res = await fetch(TURNSTILE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip ?? undefined }),
  });
  if (!res.ok) return false;
  const datos = (await res.json()) as { success?: boolean };
  return datos.success === true;
}

function construirEmail(d: DatosFormulario): { asunto: string; html: string } {
  const asunto =
    d.motivo === 'averia' ? `[Avería] ${d.clinica} – ${d.tipoEquipo}` : `[Presupuesto] ${d.clinica}`;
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
    const fd = await request.formData();
    const texto = (k: string) => {
      const v = fd.get(k);
      return typeof v === 'string' ? v.trim() : '';
    };
    motivo = motivoSeguro(texto('motivo'));

    const datos: DatosFormulario = {
      motivo: texto('motivo') as Motivo,
      clinica: texto('clinica'),
      contacto: texto('contacto'),
      telefono: texto('telefono'),
      email: texto('email'),
      poblacion: texto('poblacion'),
      tipoEquipo: texto('tipoEquipo') || undefined,
      marcaModelo: texto('marcaModelo') || undefined,
      mensaje: texto('mensaje'),
      urgencia: (texto('urgencia') || undefined) as DatosFormulario['urgencia'],
      consentimiento: texto('consentimiento') === 'si',
      web: texto('web'),
    };

    // Honeypot: fingimos éxito para no dar pistas al bot.
    if (datos.web) return redirigir(`/gracias/?motivo=${motivo ?? 'averia'}`);

    const fotos = fd.getAll('fotos').filter((f): f is File => typeof f !== 'string' && f.size > 0);

    const humano = await verificarTurnstile(texto('cf-turnstile-response'), request.headers.get('CF-Connecting-IP'), env);
    if (!humano) return redirigirError(motivo, 'turnstile');

    const { ok } = validarFormulario(datos, fotos);
    if (!ok || !motivo) return redirigirError(motivo, 'validacion');

    const { asunto, html } = construirEmail(datos);
    const attachments = await Promise.all(
      fotos.map(async (f) => ({ filename: f.name, content: aBase64(new Uint8Array(await f.arrayBuffer())) })),
    );
    const envio = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_REMITENTE,
        to: [env.EMAIL_DESTINO],
        reply_to: datos.email,
        subject: asunto,
        html,
        ...(attachments.length ? { attachments } : {}),
      }),
    });
    if (!envio.ok) return redirigirError(motivo, 'envio');

    return redirigir(`/gracias/?motivo=${motivo}`);
  } catch {
    return redirigirError(motivo, 'envio');
  }
}
