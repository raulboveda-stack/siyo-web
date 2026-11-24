import { getCollection } from 'astro:content';

export async function tiposEquipoOrdenados() {
  const tipos = await getCollection('tiposEquipo');
  return tipos.sort((a, b) => a.data.orden - b.data.orden);
}
