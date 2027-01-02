import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { obtenerEstadisticasArqueros } from "@/lib/sports-data/arqueros";

type DatosArqueros = Awaited<ReturnType<typeof obtenerEstadisticasArqueros>>;

export function GoalkeepersTable({ datos }: { datos: DatosArqueros }) {
  if (!datos.filas.length) {
    return <div className="rounded-md border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600">
      <p className="font-bold text-slate-900">No hay titularidades de arqueros registradas para este torneo y temporada.</p>
      <p className="mt-1">La lista se construye a partir de las alineaciones disponibles de partidos disputados.</p>
    </div>;
  }
  return <section aria-label="Titularidades de arqueros">
    <p className="mb-3 text-sm text-slate-600">Arqueros ordenados por partidos en los que figuran como titulares en las alineaciones registradas. No incluye ingresos desde el banco.</p>
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border"><Table>
      <TableHeader><TableRow className="bg-slate-50"><TableHead>Arquero</TableHead><TableHead>Club</TableHead><TableHead className="text-center">Titularidades registradas</TableHead></TableRow></TableHeader>
      <TableBody>{datos.filas.map((fila) => <TableRow key={`${fila.jugadorId}-${fila.equipoId}`}><TableCell className="font-bold">{fila.jugador}</TableCell><TableCell className="text-slate-500">{fila.equipo}</TableCell><TableCell className="text-center font-bold tabular-nums">{fila.titularidades}</TableCell></TableRow>)}</TableBody>
    </Table></div>
    <p className="mt-3 text-xs leading-5 text-slate-500">Cobertura: {datos.alineacionesRegistradas} de {datos.alineacionesEsperadas} alineaciones de equipo en {datos.partidosJugados} partidos disputados. {datos.alineacionesRegistradas < datos.alineacionesEsperadas ? "Faltan alineaciones, por lo que algunas cifras pueden estar incompletas. " : ""}Goles recibidos y atajadas no se muestran mientras no puedan verificarse por torneo.</p>
  </section>;
}
