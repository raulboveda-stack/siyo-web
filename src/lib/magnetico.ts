export interface Punto { x: number; y: number }
export interface Caja { left: number; top: number; width: number; height: number }

const limitar = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/** Cuánto se acerca un botón al puntero: distancia al centro × fuerza, con cada eje limitado a ±maximo px. */
export function desplazamientoMagnetico(puntero: Punto, caja: Caja, fuerza = 0.25, maximo = 10): Punto {
  const x = limitar((puntero.x - (caja.left + caja.width / 2)) * fuerza, maximo);
  const y = limitar((puntero.y - (caja.top + caja.height / 2)) * fuerza, maximo);
  return { x: x + 0, y: y + 0 }; // + 0 normaliza -0 a 0
}
