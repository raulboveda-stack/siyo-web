import { telefonoInternacional } from './telefono';
import type { Empresa } from './tipos';

export function urlAbsoluta(ruta: string, siteUrl: string): string {
  return new URL(ruta, siteUrl).href;
}

const zonas = (empresa: Empresa) => empresa.zonaServicio.map((name) => ({ '@type': 'AdministrativeArea', name }));

export function localBusinessJsonLd(empresa: Empresa, siteUrl: string): object {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    // Subtipo de LocalBusiness más preciso para un servicio técnico profesional.
    '@type': 'ProfessionalService',
    '@id': urlAbsoluta('/#empresa', siteUrl),
    name: empresa.nombre,
    description: 'Servicio técnico, reparación y venta de equipos y aparatología dental.',
    url: urlAbsoluta('/', siteUrl),
    telephone: telefonoInternacional(empresa.telefono),
    email: empresa.email,
    logo: urlAbsoluta('/icono-512.png', siteUrl),
    image: urlAbsoluta('/og-siyo.jpg', siteUrl),
    areaServed: zonas(empresa),
    hasMap: empresa.googleMapsUrl,
    // Cuando exista la URL de la ficha de Google Business, añadirla aquí.
    sameAs: [empresa.instagram],
  };
  if (empresa.aperturas?.length) {
    ld.openingHoursSpecification = empresa.aperturas.map((a) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: a.dias,
      opens: a.abre,
      closes: a.cierra,
    }));
  }
  if (empresa.mostrarDireccion) {
    ld.address = {
      '@type': 'PostalAddress',
      streetAddress: empresa.direccion.calle,
      postalCode: empresa.direccion.cp,
      addressLocality: empresa.direccion.localidad,
      addressRegion: empresa.direccion.provincia,
      addressCountry: 'ES',
    };
    if (empresa.geo) {
      ld.geo = { '@type': 'GeoCoordinates', latitude: empresa.geo.lat, longitude: empresa.geo.lng };
    }
  }
  return ld;
}

export function serviceJsonLd(
  servicio: { nombre: string; descripcion: string; ruta: string },
  empresa: Empresa,
  siteUrl: string,
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: servicio.nombre,
    description: servicio.descripcion,
    url: urlAbsoluta(servicio.ruta, siteUrl),
    provider: { '@id': urlAbsoluta('/#empresa', siteUrl) },
    areaServed: zonas(empresa),
  };
}

export function breadcrumbJsonLd(items: { nombre: string; ruta: string }[], siteUrl: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.nombre,
      item: urlAbsoluta(it.ruta, siteUrl),
    })),
  };
}
