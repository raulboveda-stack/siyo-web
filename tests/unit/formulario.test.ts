import { describe, it, expect } from 'vitest';
import { validarFormulario, LIMITES, type DatosFormulario } from '../../src/lib/formulario';

const valido: DatosFormulario = {
  motivo: 'averia',
  clinica: 'Clínica Dental Ejemplo',
  contacto: 'Ana Pérez',
  telefono: '646 49 10 28',
  email: 'ana@clinica.es',
  poblacion: 'Logroño',
  tipoEquipo: 'autoclaves',
  marcaModelo: 'Marca X 22',
  mensaje: 'El autoclave da error E5 al terminar el ciclo.',
  urgencia: 'urgente',
  consentimiento: true,
  web: '',
};
const foto = (size: number, type = 'image/jpeg') => ({ size, type });
const MB = 1024 * 1024;

describe('validarFormulario', () => {
  it('acepta datos completos y válidos', () => {
    expect(validarFormulario(valido, [foto(MB)])).toEqual({ ok: true, errores: {} });
  });

  it('exige el consentimiento', () => {
    expect(validarFormulario({ ...valido, consentimiento: false }, []).errores.consentimiento).toBeTruthy();
  });

  it('rechaza un email mal formado', () => {
    expect(validarFormulario({ ...valido, email: 'no-es-email' }, []).errores.email).toBeTruthy();
  });

  it('rechaza un teléfono no válido', () => {
    expect(validarFormulario({ ...valido, telefono: '123' }, []).errores.telefono).toBeTruthy();
  });

  it('rechaza un mensaje demasiado largo', () => {
    const r = validarFormulario({ ...valido, mensaje: 'a'.repeat(LIMITES.mensaje + 1) }, []);
    expect(r.errores.mensaje).toBeTruthy();
  });

  it('rechaza textos cortos por encima del límite', () => {
    const r = validarFormulario({ ...valido, clinica: 'a'.repeat(LIMITES.textoCorto + 1) }, []);
    expect(r.errores.clinica).toBeTruthy();
  });

  it('exige los campos obligatorios', () => {
    const r = validarFormulario({ ...valido, clinica: '  ', contacto: '', poblacion: '', mensaje: '' }, []);
    expect(Object.keys(r.errores).sort()).toEqual(['clinica', 'contacto', 'mensaje', 'poblacion']);
  });

  it('marca como no válido si el honeypot viene relleno', () => {
    expect(validarFormulario({ ...valido, web: 'http://spam' }, []).ok).toBe(false);
  });

  it('rechaza más de 3 fotos', () => {
    expect(validarFormulario(valido, [foto(1), foto(1), foto(1), foto(1)]).errores.fotos).toBeTruthy();
  });

  it('rechaza fotos que suman más de 5 MB', () => {
    expect(validarFormulario(valido, [foto(3 * MB), foto(3 * MB)]).errores.fotos).toBeTruthy();
  });

  it('rechaza archivos que no son imagen', () => {
    expect(validarFormulario(valido, [foto(100, 'application/pdf')]).errores.fotos).toBeTruthy();
  });

  it('en avería exige el tipo de equipo', () => {
    expect(validarFormulario({ ...valido, tipoEquipo: '' }, []).errores.tipoEquipo).toBeTruthy();
  });

  it('en presupuesto no exige tipo de equipo y no admite fotos', () => {
    const presupuesto = { ...valido, motivo: 'presupuesto' as const, tipoEquipo: '' };
    expect(validarFormulario(presupuesto, []).ok).toBe(true);
    expect(validarFormulario(presupuesto, [foto(100)]).errores.fotos).toBeTruthy();
  });

  it('rechaza un motivo desconocido', () => {
    expect(validarFormulario({ ...valido, motivo: 'otro' as any }, []).errores.motivo).toBeTruthy();
  });
});
