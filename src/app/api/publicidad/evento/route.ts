import { db } from "@/lib/db";

// Limita ráfagas por proceso sin conservar IPs en la base ni en los informes.
const limites = new Map<string, { hasta: number; cantidad: number }>();
function admitir(ip: string) {
  const ahora = Date.now();
  if (limites.size > 2000) for (const [clave, valor] of limites) if (valor.hasta < ahora) limites.delete(clave);
  if (limites.size > 5000 && !limites.has(ip)) return false;
  const actual = limites.get(ip);
  if (!actual || actual.hasta < ahora) { limites.set(ip, { hasta: ahora + 60_000, cantidad: 1 }); return true; }
  actual.cantidad++;
  return actual.cantidad <= 120;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return new Response(null, { status: 403 });
  try { if (new URL(origin).host !== host) return new Response(null, { status: 403 }); } catch { return new Response(null, { status: 403 }); }
  if (!admitir(request.headers.get("x-real-ip") ?? "desconocido")) return new Response(null, { status: 429 });
  if (Number(request.headers.get("content-length") ?? 0) > 1024) return new Response(null, { status: 413 });
  try {
    const reader = request.body?.getReader();
    if (!reader) return new Response(null, { status: 400 });
    let texto = "", tamano = 0;
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      tamano += value.byteLength;
      if (tamano > 1024) { await reader.cancel(); return new Response(null, { status: 413 }); }
      texto += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(texto + decoder.decode()) as { id?: unknown; tipo?: unknown };
    if (typeof data.id !== "string" || !/^[a-f0-9-]{36}$/.test(data.id) || !["carga", "visible", "clic"].includes(String(data.tipo))) return new Response(null, { status: 400 });
    const ahora = new Date();
    // Agregados diarios sin identificadores, direcciones IP ni datos de navegación.
    const carga = data.tipo === "carga" ? 1 : 0, visible = data.tipo === "visible" ? 1 : 0, clic = data.tipo === "clic" ? 1 : 0;
    await db.$executeRaw`INSERT INTO PublicidadEstadisticaDiaria (campanaId, fecha, cargas, visibles, clics) SELECT id, DATE(DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 HOUR)), ${carga}, ${visible}, ${clic} FROM PublicidadCampana WHERE id=${data.id} AND activa=TRUE AND inicio <= ${ahora} AND fin > ${ahora} ON DUPLICATE KEY UPDATE cargas=cargas+${carga}, visibles=visibles+${visible}, clics=clics+${clic}`;
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch { return new Response(null, { status: 400 }); }
}
