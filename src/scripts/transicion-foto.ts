import { NOMBRE_TRANSICION_FOTO, slugEquipoDesdeRuta } from '../lib/transiciones';

/**
 * Transición entre documentos: al ir a una página de equipo, la foto de su tarjeta
 * se transforma en la cabecera (que lleva el mismo view-transition-name fijo en CSS).
 * Sin soporte de view transitions, no hace nada.
 */
function limpiar() {
  document.querySelectorAll<HTMLElement>('[data-foto-tarjeta]').forEach((el) => el.style.removeProperty('view-transition-name'));
}

window.addEventListener('pageswap', (evento) => {
  const e = evento as Event & { viewTransition?: ViewTransition | null; activation?: { entry?: { url?: string } } | null };
  if (!e.viewTransition || !e.activation?.entry?.url) return;
  const slug = slugEquipoDesdeRuta(new URL(e.activation.entry.url).pathname);
  if (!slug) return;
  const foto = document.querySelector<HTMLElement>(`[data-foto-tarjeta="${CSS.escape(slug)}"]`);
  if (!foto) return;
  foto.style.setProperty('view-transition-name', NOMBRE_TRANSICION_FOTO);
  e.viewTransition.finished.finally(limpiar);
});

// Al volver con el botón Atrás (bfcache) no debe quedar ningún nombre asignado.
window.addEventListener('pageshow', limpiar);
