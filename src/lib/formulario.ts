import { esTelefonoValido } from './telefono';

export type Motivo = 'averia' | 'presupuesto';

export interface DatosFormulario {
  motivo: Motivo;
  clinica: string;
  contacto: string;
  telefono: string;
  email: string;
  poblacion: string;
  tipoEquipo?: string;
  marcaModelo?: string;
  mensaje: string;
  urgencia?: 'normal' | 'urgente';
  consentimiento: boolean;
  /** Honeypot: los humanos lo dejan vacío. */
  web?: string;
}

export interface ArchivoFoto {
  size: number;
  type: string;
}

export type ClaveError = keyof DatosFormulario | 'fotos';

export interface ResultadoValidacion {
  ok: boolean;
  errores: Partial<Record<ClaveError, string>>;
}

export const LIMITES = {
  textoCorto: 120,
  mensaje: 2000,
  fotosMax: 3,
  fotosBytesMax: 5 * 1024 * 1024,
} as const;

export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarFormulario(datos: DatosFormulario, fotos: ArchivoFoto[]): ResultadoValidacion {
  const errores: ResultadoValidacion['errores'] = {};
  const vacio = (v?: string) => !v || v.trim() === '';

  if (datos.motivo !== 'averia' && datos.motivo !== 'presupuesto') {
    errores.motivo = 'Elige si es una avería o un presupuesto.';
  }

  const obligatorios: [keyof DatosFormulario, string][] = [
    ['clinica', 'Indica el nombre de la clínica.'],
    ['contacto', 'Indica una persona de contacto.'],
    ['poblacion', 'Indica la población.'],
  ];
  for (const [campo, msg] of obligatorios) {
    const valor = datos[campo] as string | undefined;
    if (vacio(valor)) errores[campo] = msg;
    else if (valor!.length > LIMITES.textoCorto) errores[campo] = `Máximo ${LIMITES.textoCorto} caracteres.`;
  }
  for (const campo of ['marcaModelo', 'tipoEquipo'] as const) {
    if ((datos[campo]?.length ?? 0) > LIMITES.textoCorto) errores[campo] = `Máximo ${LIMITES.textoCorto} caracteres.`;
  }

  if (vacio(datos.mensaje)) errores.mensaje = 'Cuéntanos qué necesitas.';
  else if (datos.mensaje.length > LIMITES.mensaje) errores.mensaje = `Máximo ${LIMITES.mensaje} caracteres.`;

  if (!esTelefonoValido(datos.telefono ?? '')) errores.telefono = 'Escribe un teléfono válido de 9 cifras.';
  if ((datos.email?.length ?? 0) > LIMITES.textoCorto || !EMAIL.test(datos.email ?? '')) {
    errores.email = 'Escribe un email válido.';
  }

  if (datos.motivo === 'averia' && vacio(datos.tipoEquipo)) errores.tipoEquipo = 'Elige el tipo de equipo.';
  if (datos.urgencia !== undefined && datos.urgencia !== 'normal' && datos.urgencia !== 'urgente') {
    errores.urgencia = 'Urgencia no válida.';
  }

  if (!datos.consentimiento) errores.consentimiento = 'Necesitamos tu consentimiento para responderte.';

  if (fotos.length > 0) {
    if (datos.motivo !== 'averia') errores.fotos = 'Las fotos solo se adjuntan en avisos de avería.';
    else if (fotos.length > LIMITES.fotosMax) errores.fotos = `Máximo ${LIMITES.fotosMax} fotos.`;
    else if (fotos.reduce((s, f) => s + f.size, 0) > LIMITES.fotosBytesMax) errores.fotos = 'Las fotos no pueden superar 5 MB en total.';
    else if (fotos.some((f) => !(TIPOS_IMAGEN as readonly string[]).includes(f.type))) errores.fotos = 'Solo imágenes JPG, PNG o WebP.';
  }

  const honeypot = !vacio(datos.web);
  return { ok: !honeypot && Object.keys(errores).length === 0, errores };
}
