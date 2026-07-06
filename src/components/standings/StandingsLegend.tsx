export function StandingsLegend() {
  return (
    <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold text-slate-600">
      <span className="flex items-center gap-2"><i className="h-3 w-3 rounded bg-blue-700" />Libertadores</span>
      <span className="flex items-center gap-2"><i className="h-3 w-3 rounded bg-emerald-600" />Sudamericana</span>
      <span className="flex items-center gap-2"><i className="h-3 w-3 rounded bg-red-700" />Descenso / promoción</span>
    </div>
  );
}

