import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { onRequestPost, type Env } from '../../functions/api/formulario';

const env: Env = {
  TURNSTILE_SECRET: 'secreto',
  RESEND_API_KEY: 're_test',
  EMAIL_DESTINO: 'siyo@ejemplo.invalid',
  EMAIL_REMITENTE: 'web@ejemplo.invalid',
};

function formulario(extra: Record<string, string> = {}, fotos: File[] = []): FormData {
  const fd = new FormData();
  const base: Record<string, string> = {
    motivo: 'averia',
    clinica: 'Clínica Ejemplo',
    contacto: 'Ana Pérez',
    telefono: '646 49 10 28',
    email: 'ana@clinica.es',
    poblacion: 'Logroño',
    tipoEquipo: 'autoclaves',
    marcaModelo: '',
    mensaje: 'El autoclave da error.',
    urgencia: 'normal',
    consentimiento: 'si',
    web: '',
    'cf-turnstile-response': 'token',
    ...extra,
  };
  for (const [k, v] of Object.entries(base)) fd.set(k, v);
  for (const f of fotos) fd.append('fotos', f);
  return fd;
}

function peticion(fd: FormData): Request {
  return new Request('https://siyo.example/api/formulario', {
    method: 'POST',
    body: fd,
    headers: { Origin: 'https://siyo.example', 'CF-Connecting-IP': '203.0.113.7' },
  });
}

type Llamada = { url: string; body: any };
let llamadas: Llamada[];

function simularFetch({ turnstile = { success: true, hostname: 'siyo.example' }, resendStatus = 200 } = {}) {
  llamadas = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      const body = init.body instanceof FormData ? Object.fromEntries(init.body) : JSON.parse(String(init.body));
      llamadas.push({ url, body });
      if (url.includes('turnstile')) return new Response(JSON.stringify(turnstile));
      return new Response('{}', { status: resendStatus });
    }),
  );
}
const llamadasResend = () => llamadas.filter((l) => l.url.includes('resend'));

beforeEach(() => simularFetch());
afterEach(() => vi.unstubAllGlobals());

describe('onRequestPost', () => {
  it('caso válido: envía el email y redirige a gracias', async () => {
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toBe('/gracias/?motivo=averia');
    const [envio] = llamadasResend();
    expect(envio.body.reply_to).toBe('ana@clinica.es');
    expect(envio.body.subject.startsWith('[Avería]')).toBe(true);
    expect(envio.body.to).toEqual(['siyo@ejemplo.invalid']);
  });

  it('Turnstile fallido: no envía y redirige con error=turnstile', async () => {
    simularFetch({ turnstile: { success: false, hostname: 'siyo.example' } });
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.headers.get('Location')).toBe('/contacto/?motivo=averia&error=turnstile');
    expect(llamadasResend()).toHaveLength(0);
  });

  it('sin secreto de Turnstile configurado falla cerrado', async () => {
    const res = await onRequestPost({ request: peticion(formulario()), env: { ...env, TURNSTILE_SECRET: '' } });
    expect(res.headers.get('Location')).toContain('error=turnstile');
    expect(llamadasResend()).toHaveLength(0);
  });

  it('datos inválidos: no envía y redirige con error=validacion', async () => {
    const res = await onRequestPost({ request: peticion(formulario({ email: 'mal' })), env });
    expect(res.headers.get('Location')).toBe('/contacto/?motivo=averia&error=validacion');
    expect(llamadasResend()).toHaveLength(0);
  });

  it('honeypot relleno: redirige a gracias sin llamar a nadie', async () => {
    const res = await onRequestPost({ request: peticion(formulario({ web: 'http://spam' })), env });
    expect(res.headers.get('Location')).toBe('/gracias/?motivo=averia');
    expect(llamadas).toHaveLength(0);
  });

  it('fallo de Resend: redirige con error=envio', async () => {
    simularFetch({ resendStatus: 500 });
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.headers.get('Location')).toBe('/contacto/?motivo=averia&error=envio');
  });

  it('escapa el HTML del mensaje', async () => {
    await onRequestPost({ request: peticion(formulario({ mensaje: '<script>alert(1)</script>' })), env });
    const html: string = llamadasResend()[0].body.html;
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('adjunta las fotos en base64', async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])], 'foto.jpg', { type: 'image/jpeg' });
    await onRequestPost({ request: peticion(formulario({}, [jpeg])), env });
    const [adj] = llamadasResend()[0].body.attachments;
    expect(adj.filename).toBe('foto.jpg');
    expect(adj.content).toBe(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString('base64'));
  });

  it('un motivo inválido no se refleja en la redirección', async () => {
    const res = await onRequestPost({ request: peticion(formulario({ motivo: '"><script>' })), env });
    expect(res.headers.get('Location')).toBe('/contacto/?error=validacion');
  });

  it('un error inesperado no devuelve 5xx', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('red caída'); }));
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toContain('error=');
  });
});
