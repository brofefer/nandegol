import Image from "next/image";
import { Shield } from "lucide-react";
import { formatearPromedio } from "@/lib/sports-data/tablas-anuales-calculo";
import type { obtenerTablasAnuales } from "@/lib/sports-data/tablas-anuales";

type Tablas = Awaited<ReturnType<typeof obtenerTablasAnuales>>;

function Equipo({ nombre, logoUrl }: { nombre: string; logoUrl?: string }) {
  return <span className="flex items-center gap-2">{logoUrl ? <Image src={logoUrl} alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" /> : <Shield className="h-6 w-6 shrink-0 text-slate-400" />}<span>{nombre}</span></span>;
}

function Aviso({ tablas, soloAnio }: { tablas: Tablas; soloAnio?: number }) {
  const cobertura = tablas.cobertura.filter((item) => soloAnio === undefined || item.anio === soloAnio);
  const faltantes = cobertura.filter((item) => item.faltanTorneos).map((item) => item.anio);
  const registrados = cobertura.reduce((suma, item) => suma + item.registrados, 0);
  const conResultado = cobertura.reduce((suma, item) => suma + item.conResultado, 0);
  return <p className="mt-3 text-xs leading-5 text-slate-500">Cálculo con resultados disponibles: {conResultado} de {registrados} partidos registrados en el período.{faltantes.length ? ` Faltan datos de Apertura o Clausura en ${faltantes.join(", ")}.` : ""} No contempla sanciones ni resuelve empates oficiales.</p>;
}

export function TablaAcumulativa({ tablas, temporada }: { tablas: Tablas; temporada: number }) {
  return <section aria-label={`Tabla acumulativa ${temporada}`}>
    <h2 className="text-xl font-black text-slate-950">Acumulativa {temporada}</h2>
    <p className="mb-4 mt-2 text-sm text-slate-600">Suma los puntos del Apertura y Clausura de {temporada}. La clasificación a copas {temporada + 1} también depende de los títulos y la Copa Paraguay.</p>
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <table className="w-full min-w-[640px] text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["#", "Equipo", "PJ", "PG", "PE", "PP", "GF", "GC", "DG", "Pts"].map((x) => <th key={x} scope="col" className={`px-3 py-3 ${x === "Equipo" ? "text-left" : "text-center"}`}>{x}</th>)}</tr></thead>
        <tbody>{tablas.acumulada.map((fila, i) => <tr key={fila.equipoId} className="border-t border-slate-100"><td className="px-3 py-3 text-center text-slate-500">{i + 1}</td><th scope="row" className="px-3 py-3 text-left font-bold"><Equipo nombre={fila.nombre} logoUrl={fila.logoUrl} /></th>{[fila.jugados, fila.ganados, fila.empatados, fila.perdidos, fila.golesFavor, fila.golesContra, fila.golesFavor - fila.golesContra, fila.puntos].map((valor, j) => <td key={j} className={`px-3 py-3 text-center tabular-nums ${j === 7 ? "font-black" : "text-slate-600"}`}>{valor}</td>)}</tr>)}</tbody>
      </table>
    </div>
    {!tablas.acumulada.length && <p className="mt-4 text-sm text-slate-500">No hay partidos registrados para esta temporada.</p>}
    <Aviso tablas={tablas} soloAnio={temporada} />
  </section>;
}

export function TablaPromedios({ tablas, temporada }: { tablas: Tablas; temporada: number }) {
  return <section aria-label={`Tabla de promedios ${temporada}`}>
    <h2 className="text-xl font-black text-slate-950">Promedios {temporada}</h2>
    <p className="mb-4 mt-2 text-sm text-slate-600">Puntos divididos por partidos disputados en Primera durante {tablas.anios.slice().reverse().join(", ")}. Los clubes ascendidos suman únicamente los partidos que jugaron en Primera.</p>
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <table className="w-full min-w-[590px] text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["#", "Equipo", "Prom.", "Puntos", "PJ", ...tablas.anios.map(String)].map((x) => <th key={x} scope="col" className={`px-3 py-3 ${x === "Equipo" ? "text-left" : "text-center"}`}>{x}</th>)}</tr></thead>
        <tbody>{tablas.promedios.map((fila, i) => <tr key={fila.equipoId} className="border-t border-slate-100"><td className="px-3 py-3 text-center text-slate-500">{i + 1}</td><th scope="row" className="px-3 py-3 text-left font-bold"><Equipo nombre={fila.nombre} logoUrl={fila.logoUrl} /></th><td className="px-3 py-3 text-center font-black tabular-nums">{formatearPromedio(fila.puntos, fila.jugados)}</td><td className="px-3 py-3 text-center tabular-nums">{fila.puntos}</td><td className="px-3 py-3 text-center tabular-nums">{fila.jugados}</td>{tablas.anios.map((anio) => <td key={anio} className="px-3 py-3 text-center tabular-nums text-slate-600">{fila.puntosPorAnio[anio]}</td>)}</tr>)}</tbody>
      </table>
    </div>
    {!tablas.promedios.length && <p className="mt-4 text-sm text-slate-500">No hay partidos registrados para esta temporada.</p>}
    <Aviso tablas={tablas} />
  </section>;
}
