import { AdminLayout } from "@/components/admin/AdminLayout";
import { requerirPermiso } from "@/lib/admin/auth";
import { fechaYHoraParaguay, formatearFechaHoraParaguay } from "@/lib/fecha-hora";
import { listarCampanas, UBICACIONES, type CampanaConTotales, type Ubicacion } from "@/lib/publicidad/datos";
import { guardarCampana } from "./actions";

const input = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900";
function fechaInput(fecha: Date) { const p = fechaYHoraParaguay(fecha); return `${p.fecha}T${p.hora}`; }
function numero(valor: bigint) { return Number(valor).toLocaleString("es-PY"); }
function estado(c: CampanaConTotales) { const ahora = Date.now(); return !c.activa ? "Pausada" : c.inicio.getTime() > ahora ? "Programada" : c.fin.getTime() <= ahora ? "Finalizada" : "En publicación"; }
function Formulario({ campana }: { campana?: CampanaConTotales }) {
  return <form action={guardarCampana} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2">
    {campana && <input type="hidden" name="id" value={campana.id} />}
    <label className="text-sm font-bold">Nombre de la campaña<input className={input} name="nombre" maxLength={160} required defaultValue={campana?.nombre} placeholder="Ej.: Lanzamiento de verano" /></label>
    <label className="text-sm font-bold">Anunciante<input className={input} name="anunciante" maxLength={160} required defaultValue={campana?.anunciante} placeholder="Nombre de la marca" /></label>
    <label className="text-sm font-bold">Enlace de destino<input className={input} name="destino" type="url" maxLength={2000} required defaultValue={campana?.destino} placeholder="https://ejemplo.com" /></label>
    <label className="text-sm font-bold">Inicio · hora de Paraguay<input className={input} name="inicio" type="datetime-local" required defaultValue={campana ? fechaInput(campana.inicio) : undefined} /></label>
    <label className="text-sm font-bold">Finalización · hora de Paraguay<input className={input} name="fin" type="datetime-local" required defaultValue={campana ? fechaInput(campana.fin) : undefined} /></label>
    <div className="sm:col-span-2"><h3 className="font-black">Espacios y piezas publicitarias</h3><p className="mt-1 text-xs leading-5 text-slate-600">Selecciona uno o varios espacios y sube una imagen principal para cada uno. Puedes añadir una versión para celular. JPG, PNG, WebP o AVIF; hasta 2 MB por imagen y 6 MB en total por envío.</p></div>
    {(Object.entries(UBICACIONES) as [Ubicacion, string][]).map(([ubicacion, etiqueta]) => {
      const anterior = campana?.espacios.find(e => e.ubicacion === ubicacion);
      const medida = ubicacion === "portada-superior" ? "Escritorio: 728 × 90; celular: 320 × 100." : ubicacion === "portada-flujo-movil" ? "Celular: 320 × 100 o 300 × 250." : ubicacion === "portada-lateral" ? "Escritorio y celular: 300 × 250 o 250 × 250." : "Escritorio: 300 × 600; celular: 300 × 250.";
      return <fieldset key={ubicacion} className="grid content-start gap-3 rounded-md border border-slate-200 p-4"><label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="ubicaciones" value={ubicacion} defaultChecked={Boolean(anterior) || (!campana && ubicacion === "portada-superior")} />{etiqueta}</label><p className="text-xs leading-5 text-slate-500">{medida}</p>
        <label className="text-xs font-bold">Imagen principal {anterior && <span className="font-normal text-slate-500">(opcional para conservar)</span>}<input className={input} name={`escritorio:${ubicacion}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></label>
        <label className="text-xs font-bold">Imagen para celular (opcional)<input className={input} name={`movil:${ubicacion}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></label>
        {anterior && <p className="text-xs text-slate-500">Imagen actual: <a className="text-red-700 underline" href={anterior.imagenEscritorio} target="_blank" rel="noreferrer">principal</a>{anterior.imagenMovil && <> · <a className="text-red-700 underline" href={anterior.imagenMovil} target="_blank" rel="noreferrer">celular</a></>}</p>}
        {anterior?.imagenMovil && <label className="flex items-center gap-2 text-xs"><input type="checkbox" name={`quitarMovil:${ubicacion}`} /> Quitar imagen móvil actual</label>}
      </fieldset>;
    })}
    <div className="flex flex-wrap items-center gap-5 sm:col-span-2"><label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="activa" defaultChecked={Boolean(campana?.activa)} /> Activar campaña</label><span className="text-xs text-slate-500">Solo se publica dentro del período elegido. Al dejarla desactivada queda en pausa.</span></div>
    <div className="sm:col-span-2"><button className="rounded-md bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-800" type="submit">{campana ? "Guardar cambios" : "Crear campaña"}</button></div>
  </form>;
}

export default async function PublicidadPage({ searchParams }: { searchParams: Promise<{ error?: string; guardada?: string; desde?: string; hasta?: string }> }) {
  await requerirPermiso("publicidad.gestionar");
  const params = await searchParams;
  const fechaValida = (valor?: string) => valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) && !Number.isNaN(Date.parse(`${valor}T00:00:00Z`)) && new Date(`${valor}T00:00:00Z`).toISOString().slice(0, 10) === valor ? valor : undefined;
  const desde = fechaValida(params.desde), hasta = fechaValida(params.hasta);
  const campanas = await listarCampanas(desde, hasta);
  return <AdminLayout title="Publicidad"><div className="grid gap-7">
    <div><h1 className="text-2xl font-black text-slate-950">Campañas publicitarias</h1><p className="mt-2 text-sm text-slate-600">Una campaña puede ocupar varios espacios. Las campañas activas en un mismo espacio se alternan cada 15 segundos mientras el anuncio está visible. Las fechas y horas se interpretan en horario de Paraguay.</p></div>
    {params.error && <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-800">No se pudo guardar: {params.error}</p>}
    {params.guardada && <p role="status" className="rounded-md bg-green-50 p-4 text-sm text-green-800">Campaña guardada correctamente.</p>}
    <details className="rounded-lg border border-slate-200 bg-white"><summary className="cursor-pointer p-4 font-black text-slate-950">Crear una campaña</summary><Formulario /></details>
    <section><h2 className="mb-2 text-xl font-black">Campañas creadas</h2><p className="mb-4 text-sm text-slate-500">Los totales reúnen todos los espacios de cada campaña. Cargas: veces que se procesó el anuncio en el navegador. Visible: al menos el 50 % en pantalla durante un segundo. Las cifras son estimaciones, pueden incluir tráfico automatizado y no miden personas únicas.</p>
      <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4"><label className="text-xs font-bold">Desde<input className={input} type="date" name="desde" defaultValue={desde} /></label><label className="text-xs font-bold">Hasta<input className={input} type="date" name="hasta" defaultValue={hasta} /></label><button className="rounded-md bg-slate-800 px-4 py-2 text-sm font-bold text-white" type="submit">Filtrar informe</button><a href="/admin/publicidad" className="px-2 py-2 text-sm font-bold text-red-700">Ver todo</a></form>
      <div className="grid gap-3">{campanas.map(c => <details key={c.id} className="rounded-lg border border-slate-200 bg-white"><summary className="cursor-pointer p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><strong>{c.nombre}</strong><p className="text-sm text-slate-500">{c.anunciante} · {c.espacios.map(e => UBICACIONES[e.ubicacion] ?? e.ubicacion).join(", ")}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{estado(c)}</span></div><p className="mt-3 text-xs text-slate-500">{formatearFechaHoraParaguay(c.inicio)} a {formatearFechaHoraParaguay(c.fin)} · hora de Paraguay</p><p className="mt-2 text-sm font-bold">{numero(c.cargas)} cargas · {numero(c.visibles)} visibles · {numero(c.clics)} clics</p></summary><div className="p-4 pt-0"><Formulario campana={c} /></div></details>)}{campanas.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Todavía no hay campañas. Crea una y actívala cuando quieras publicarla.</p>}</div>
    </section>
  </div></AdminLayout>;
}
