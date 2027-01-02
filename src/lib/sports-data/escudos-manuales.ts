import { slugify } from "@/lib/slugify";
import type { Match } from "@/types/match";

export function asignarEscudosManuales(partidos: Match[], equipos: { nombre: string; logoUrl?: string }[]): Match[] {
  const porNombre = new Map<string, string | undefined>();
  for (const equipo of equipos) {
    const clave = slugify(equipo.nombre);
    // Los nombres repetidos son ambiguos: no adivinar a qué club corresponde.
    if (porNombre.has(clave)) porNombre.set(clave, undefined);
    else porNombre.set(clave, equipo.logoUrl);
  }
  return partidos.map((partido) => ({
    ...partido,
    homeTeamLogoUrl: partido.homeTeamLogoUrl ?? ((partido.homeTeamExternalId ?? 0) < 0 && partido.homeTeamName ? porNombre.get(slugify(partido.homeTeamName)) : undefined),
    awayTeamLogoUrl: partido.awayTeamLogoUrl ?? ((partido.awayTeamExternalId ?? 0) < 0 && partido.awayTeamName ? porNombre.get(slugify(partido.awayTeamName)) : undefined),
  }));
}
