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
    referencia_interna: '',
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
    const res = await onRequestPost({ request: peticion(formulario({ referencia_interna: 'http://spam' })), env });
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
    expect(adj.filename).toBe('foto-1.jpg');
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

describe('endurecimiento (Task 10)', () => {
  function peticionCon(fd: FormData, cabeceras: Record<string, string>): Request {
    return new Request('https://siyo.example/api/formulario', { method: 'POST', body: fd, headers: cabeceras });
  }

  it('rechaza un Origin de otro sitio (CSRF)', async () => {
    const res = await onRequestPost({ request: peticionCon(formulario(), { Origin: 'https://evil.example' }), env });
    expect(res.headers.get('Location')).toContain('error=validacion');
    expect(llamadas).toHaveLength(0);
  });

  it('rechaza Sec-Fetch-Site cross-site', async () => {
    const req = peticionCon(formulario(), { Origin: 'https://siyo.example', 'Sec-Fetch-Site': 'cross-site' });
    const res = await onRequestPost({ request: req, env });
    expect(res.headers.get('Location')).toContain('error=validacion');
    expect(llamadas).toHaveLength(0);
  });

  it('rechaza peticiones de más de 6 MB antes de leerlas', async () => {
    const req = peticionCon(formulario(), { Origin: 'https://siyo.example', 'Content-Length': String(7 * 1024 * 1024) });
    const res = await onRequestPost({ request: req, env });
    expect(res.headers.get('Location')).toContain('error=validacion');
    expect(llamadas).toHaveLength(0);
  });

  it('elimina saltos de línea del asunto (inyección de cabeceras)', async () => {
    await onRequestPost({ request: peticion(formulario({ clinica: 'Clínica\r\nBcc: x@y.z' })), env });
    const asunto: string = llamadasResend()[0].body.subject;
    expect(asunto).not.toMatch(/[\r\n]/);
  });

  it('rechaza un PDF disfrazado de JPEG (magic bytes)', async () => {
    const pdf = new File([new TextEncoder().encode('%PDF-1.7 ...')], 'foto.jpg', { type: 'image/jpeg' });
    const res = await onRequestPost({ request: peticion(formulario({}, [pdf])), env });
    expect(res.headers.get('Location')).toContain('error=validacion');
    expect(llamadasResend()).toHaveLength(0);
  });

  it('acepta PNG y WebP reales', async () => {
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])], 'a.png', { type: 'image/png' });
    const webp = new File([new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ')], 'b.webp', { type: 'image/webp' });
    const res = await onRequestPost({ request: peticion(formulario({}, [png, webp])), env });
    expect(res.headers.get('Location')).toBe('/gracias/?motivo=averia');
  });

  it('sanea el nombre de los adjuntos', async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], '../../etc/pass wd<>.jpg', { type: 'image/jpeg' });
    await onRequestPost({ request: peticion(formulario({}, [jpeg])), env });
    const nombre: string = llamadasResend()[0].body.attachments[0].filename;
    expect(nombre).toMatch(/^[\w.-]{1,60}$/);
    expect(nombre).not.toContain('..');
  });

  it('Turnstile con hostname distinto se rechaza', async () => {
    simularFetch({ turnstile: { success: true, hostname: 'otro.example' } });
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.headers.get('Location')).toContain('error=turnstile');
  });

  it('las respuestas llevan Cache-Control: no-store', async () => {
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('las llamadas externas tienen timeout', async () => {
    const señales: (AbortSignal | undefined | null)[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
      señales.push(init.signal);
      return new Response(url.includes('turnstile') ? JSON.stringify({ success: true, hostname: 'siyo.example' }) : '{}');
    }));
    await onRequestPost({ request: peticion(formulario()), env });
    expect(señales).toHaveLength(2);
    expect(señales.every((s) => s instanceof AbortSignal)).toBe(true);
  });
});

describe('correcciones de la revisión final', () => {
  it('un políglota JPEG llamado .html se adjunta con extensión .jpg', async () => {
    const poli = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x3c, 0x68])], 'factura.html', { type: 'image/jpeg' });
    await onRequestPost({ request: peticion(formulario({}, [poli])), env });
    expect(llamadasResend()[0].body.attachments[0].filename).toBe('foto-1.jpg');
  });

  it('el nombre del adjunto sale del tipo detectado (png, webp)', async () => {
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])], 'x.hta', { type: 'image/png' });
    const webp = new File([new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ')], 'y.svg', { type: 'image/webp' });
    await onRequestPost({ request: peticion(formulario({}, [png, webp])), env });
    expect(llamadasResend()[0].body.attachments.map((a: any) => a.filename)).toEqual(['foto-1.png', 'foto-2.webp']);
  });

  it('registra el fallo de Resend sin datos personales', async () => {
    simularFetch({ resendStatus: 500 });
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    await onRequestPost({ request: peticion(formulario()), env });
    expect(espia).toHaveBeenCalled();
    const registrado = espia.mock.calls.flat().join(' ');
    expect(registrado).toContain('500');
    expect(registrado).not.toContain('ana@clinica.es');
    espia.mockRestore();
  });

  it('registra por qué rechaza Turnstile (códigos y hostname), sin datos personales', async () => {
    simularFetch({ turnstile: { success: false, hostname: 'siyo.example', 'error-codes': ['invalid-input-secret'] } as any });
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    await onRequestPost({ request: peticion(formulario()), env });
    const registrado = espia.mock.calls.flat().join(' ');
    expect(registrado).toContain('invalid-input-secret');
    expect(registrado).toContain('siyo.example');
    expect(registrado).not.toContain('ana@clinica.es');
    expect(registrado).not.toContain('secreto');
    espia.mockRestore();
  });

  it('registra los códigos de Turnstile aunque responda 400', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ success: false, 'error-codes': ['invalid-input-secret'] }), { status: 400 })));
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await onRequestPost({ request: peticion(formulario()), env });
    expect(res.headers.get('Location')).toContain('error=turnstile');
    expect(espia.mock.calls.flat().join(' ')).toContain('invalid-input-secret');
    espia.mockRestore();
  });

  it('al rechazar el secreto registra su longitud y si tiene espacios, nunca su valor', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ success: false, 'error-codes': ['invalid-input-secret'] }), { status: 400 })));
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    await onRequestPost({ request: peticion(formulario()), env: { ...env, TURNSTILE_SECRET: ' secreto\n' } });
    const registrado = espia.mock.calls.flat().join(' ');
    expect(registrado).toContain('longitud_secreto=9');
    expect(registrado).toContain('espacios=si');
    expect(registrado).not.toContain('secreto\n');
    expect(registrado).not.toMatch(/ secreto/);
    espia.mockRestore();
  });

  it('registra el hostname cuando Turnstile valida otro dominio', async () => {
    simularFetch({ turnstile: { success: true, hostname: 'otro.example' } });
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    await onRequestPost({ request: peticion(formulario()), env });
    const registrado = espia.mock.calls.flat().join(' ');
    expect(registrado).toContain('otro.example');
    expect(registrado).toContain('siyo.example');
    espia.mockRestore();
  });

  it('registra las excepciones inesperadas', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('red caída'); }));
    const espia = vi.spyOn(console, 'error').mockImplementation(() => {});
    await onRequestPost({ request: peticion(formulario()), env });
    expect(espia.mock.calls.flat().join(' ')).toContain('TypeError');
    espia.mockRestore();
  });

  it('un campo "web" rellenado por el autocompletado no descarta la solicitud', async () => {
    const res = await onRequestPost({ request: peticion(formulario({ web: 'https://clinica.es' })), env });
    expect(res.headers.get('Location')).toBe('/gracias/?motivo=averia');
    expect(llamadasResend()).toHaveLength(1);
  });
});
