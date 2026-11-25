import { desplazamientoMagnetico } from '../lib/magnetico';

/**
 * Cursor propio (un círculo que sigue al ratón) y botones "magnéticos".
 * Solo con ratón y sin preferencia de movimiento reducido. El cursor nativo no se oculta.
 */
const conRaton = matchMedia('(pointer: fine)').matches;
const sinReducir = matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (conRaton && sinReducir) {
  const cursor = document.createElement('div');
  cursor.setAttribute('data-cursor', '');
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);

  let destinoX = -100, destinoY = -100, x = -100, y = -100;
  const seguir = () => {
    x += (destinoX - x) * 0.22;
    y += (destinoY - y) * 0.22;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(seguir);
  };
  requestAnimationFrame(seguir);

  addEventListener('pointermove', (e) => {
    destinoX = e.clientX;
    destinoY = e.clientY;
    cursor.toggleAttribute('data-visible', true);
    const interactivo = (e.target as Element | null)?.closest('a, button, [role="button"], input, textarea, select, label');
    cursor.toggleAttribute('data-sobre', Boolean(interactivo));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor.removeAttribute('data-visible'));

  document.querySelectorAll<HTMLElement>('.boton').forEach((boton) => {
    boton.addEventListener('pointermove', (e) => {
      const d = desplazamientoMagnetico({ x: e.clientX, y: e.clientY }, boton.getBoundingClientRect());
      boton.style.setProperty('translate', `${d.x}px ${d.y}px`);
    });
    boton.addEventListener('pointerleave', () => boton.style.removeProperty('translate'));
  });
}
