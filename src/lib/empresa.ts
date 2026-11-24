import { getEntry } from 'astro:content';
import type { Empresa } from './tipos';

export async function obtenerEmpresa(): Promise<Empresa> {
  const entrada = await getEntry('empresa', 'siyo');
  if (!entrada) throw new Error('Falta src/content/empresa.json con id "siyo"');
  const datos = entrada.data;
  if (process.env.SIYO_TEST_OCULTAR_DIRECCION === '1') {
    return { ...datos, mostrarDireccion: false };
  }
  return datos;
}
