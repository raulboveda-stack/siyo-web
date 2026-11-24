/** Devuelve los 9 dígitos nacionales de un teléfono español, sin prefijo. */
function digitosNacionales(numero: string): string {
  let d = numero.replace(/\D/g, '');
  if (d.startsWith('0034')) d = d.slice(4);
  else if (d.length === 11 && d.startsWith('34')) d = d.slice(2);
  if (!/^[6789]\d{8}$/.test(d)) throw new Error('Teléfono no válido');
  return d;
}

export function esTelefonoValido(numero: string): boolean {
  try {
    digitosNacionales(numero);
    return true;
  } catch {
    return false;
  }
}

export function enlaceTel(numero: string): string {
  return `tel:+34${digitosNacionales(numero)}`;
}

export function enlaceWhatsApp(numero: string, mensaje?: string): string {
  const base = `https://wa.me/34${digitosNacionales(numero)}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

export function formatoVisible(numero: string): string {
  const d = digitosNacionales(numero);
  return `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}`;
}

export function telefonoInternacional(numero: string): string {
  return `+34${digitosNacionales(numero)}`;
}
