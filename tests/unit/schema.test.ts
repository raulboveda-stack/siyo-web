import { describe, it, expect } from 'vitest';
import { localBusinessJsonLd, breadcrumbJsonLd } from '../../src/lib/schema';
import type { Empresa } from '../../src/lib/tipos';

const empresa: Empresa = {
  nombre: 'SIYO Dental',
  telefono: '646 49 10 28',
  whatsapp: '646 49 10 28',
  email: 'info@ejemplo.invalid',
  direccion: { calle: 'C. Sta. Isabel, 4', cp: '26002', localidad: 'Logroño', provincia: 'La Rioja' },
  mostrarDireccion: true,
  horario: [],
  zonaServicio: ['Logroño', 'La Rioja'],
  marcas: [],
  instagram: 'https://www.instagram.com/siyo_dental/',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Siyo',
  provisional: [],
};
const site = 'https://siyo.example';

describe('localBusinessJsonLd', () => {
  it('incluye la dirección cuando mostrarDireccion es true', () => {
    const ld = localBusinessJsonLd(empresa, site) as any;
    expect(ld['@type']).toBe('LocalBusiness');
    expect(ld.address.streetAddress).toBe('C. Sta. Isabel, 4');
    expect(ld.address.postalCode).toBe('26002');
    expect(ld.address.addressLocality).toBe('Logroño');
    expect(ld.address.addressCountry).toBe('ES');
  });

  it('omite la dirección pero mantiene areaServed cuando mostrarDireccion es false', () => {
    const ld = localBusinessJsonLd({ ...empresa, mostrarDireccion: false }, site) as any;
    expect(ld).not.toHaveProperty('address');
    expect(ld.areaServed).toHaveLength(2);
  });

  it('usa el teléfono en formato internacional', () => {
    const ld = localBusinessJsonLd(empresa, site) as any;
    expect(ld.telephone).toBe('+34646491028');
    expect(ld.sameAs).toContain(empresa.instagram);
  });
});

describe('breadcrumbJsonLd', () => {
  it('numera posiciones y usa URLs absolutas', () => {
    const ld = breadcrumbJsonLd(
      [
        { nombre: 'Inicio', ruta: '/' },
        { nombre: 'Servicio técnico', ruta: '/servicio-tecnico/' },
      ],
      site,
    ) as any;
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement.map((i: any) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1].item).toBe('https://siyo.example/servicio-tecnico/');
  });
});
