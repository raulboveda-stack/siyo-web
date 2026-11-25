/** Nombre de view-transition compartido entre la foto de la tarjeta pulsada y la cabecera de la página de equipo. */
export const NOMBRE_TRANSICION_FOTO = 'foto-equipo';

const RUTA_EQUIPO = /^\/servicio-tecnico\/([a-z0-9-]+)\/?$/;

/** Slug de una página de equipo (`/servicio-tecnico/<slug>/`), o null en cualquier otra ruta. */
export function slugEquipoDesdeRuta(pathname: string): string | null {
  return RUTA_EQUIPO.exec(pathname)?.[1] ?? null;
}
