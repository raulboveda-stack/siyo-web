import { telefonoInternacional } from './telefono';
import type { Empresa } from './tipos';

export function urlAbsoluta(ruta: string, siteUrl: string): string {
  return new URL(ruta, siteUrl).href;
}

export function localBusinessJsonLd(empresa: Empresa, siteUrl: string): object {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': urlAbsoluta('/#empresa', siteUrl),
    name: empresa.nombre,
    description: 'Servicio técnico, reparación y venta de equipos y aparatología dental.',
    url: urlAbsoluta('/', siteUrl),
    telephone: telefonoInternacional(empresa.telefono),
    image: urlAbsoluta('/favicon.svg', siteUrl),
    areaServed: empresa.zonaServicio.map((name) => ({ '@type': 'AdministrativeArea', name })),
    sameAs: [empresa.instagram, empresa.googleMapsUrl],
  };
  if (empresa.mostrarDireccion) {
    ld.address = {
      '@type': 'PostalAddress',
      streetAddress: empresa.direccion.calle,
      postalCode: empresa.direccion.cp,
      addressLocality: empresa.direccion.localidad,
      addressRegion: empresa.direccion.provincia,
      addressCountry: 'ES',
    };
  }
  return ld;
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
