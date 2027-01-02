export type AnuncioRotacion = { id: string; inicio: string; fin: string };
/** Siguiente campaña vigente; una vuelta muestra cada campaña una vez. */
export function siguienteCampana<T extends AnuncioRotacion>(lista: T[], actual: string | null, ahora: number): string | null {
  const activas = lista.filter(c => Date.parse(c.inicio) <= ahora && Date.parse(c.fin) > ahora);
  if (!activas.length) return null;
  const posicion = activas.findIndex(c => c.id === actual);
  return activas[(posicion + 1) % activas.length].id;
}
