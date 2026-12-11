import { describe, it, expect } from 'vitest';
import { localBusinessJsonLd, breadcrumbJsonLd, serviceJsonLd } from '../../src/lib/schema';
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
    expect(ld['@type']).toBe('ProfessionalService');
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

describe("localBusinessJsonLd: datos completos", () => {
  it("incluye logo PNG, imagen para compartir y email", () => {
    const ld = localBusinessJsonLd(empresa, site) as any;
    expect(ld.logo).toBe("https://siyo.example/icono-512.png");
    expect(ld.image).toBe("https://siyo.example/og-siyo.jpg");
    expect(ld.email).toBe("info@ejemplo.invalid");
  });
  it("el enlace de Maps va en hasMap, no en sameAs", () => {
    const ld = localBusinessJsonLd(empresa, site) as any;
    expect(ld.hasMap).toBe(empresa.googleMapsUrl);
    expect(ld.sameAs).toEqual([empresa.instagram]);
  });
});

describe("serviceJsonLd", () => {
  it("describe el servicio con proveedor enlazado a la empresa y zona", () => {
    const ld = serviceJsonLd({ nombre: "Reparación de autoclaves", descripcion: "Texto", ruta: "/servicio-tecnico/autoclaves/" }, empresa, site) as any;
    expect(ld["@type"]).toBe("Service");
    expect(ld.name).toBe("Reparación de autoclaves");
    expect(ld.url).toBe("https://siyo.example/servicio-tecnico/autoclaves/");
    expect(ld.provider).toEqual({ "@id": "https://siyo.example/#empresa" });
    expect(ld.areaServed.map((a: any) => a.name)).toEqual(["Logroño", "La Rioja"]);
  });
});

describe('localBusinessJsonLd: horario y ubicación', () => {
  const conDatos = {
    ...empresa,
    aperturas: [{ dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:00', cierra: '20:00' }],
    geo: { lat: 42.4592, lng: -2.4475 },
  } as Empresa;

  it('declara el horario como openingHoursSpecification', () => {
    const ld = localBusinessJsonLd(conDatos, site) as any;
    expect(ld.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '20:00',
      },
    ]);
  });

  it('declara las coordenadas como GeoCoordinates junto a la dirección', () => {
    const ld = localBusinessJsonLd(conDatos, site) as any;
    expect(ld.geo).toEqual({ '@type': 'GeoCoordinates', latitude: 42.4592, longitude: -2.4475 });
  });

  it('no publica coordenadas si la dirección está oculta', () => {
    const ld = localBusinessJsonLd({ ...conDatos, mostrarDireccion: false }, site) as any;
    expect(ld).not.toHaveProperty('geo');
  });

  it('sin datos de horario ni ubicación no añade esos campos', () => {
    const ld = localBusinessJsonLd(empresa, site) as any;
    expect(ld).not.toHaveProperty('openingHoursSpecification');
    expect(ld).not.toHaveProperty('geo');
  });
});
