# Integracion segura con API-Football

## Marcador en vivo

El ticker público nunca consulta API-Football directamente. Lee MySQL mediante
`/api/marcador/clausura` cada 60 segundos. El minuto a minuto abierto lee MySQL
cada 10 segundos mientras el partido está activo. El servidor actualiza MySQL
mediante el modo protegido `en-vivo`.

Ejecutar cada minuto desde el programador del servidor:

```bash
npm run sync:live
```

El comando revisa primero el calendario local. Sólo consume API-Football cuando
hay partidos entre 60 minutos antes del inicio y 3,5 horas después. Primero
actualiza los fixtures por ID para detectar cambios de horario, sede y estado;
después consulta el marcador en vivo. Las alineaciones usan una caché de 15
minutos y se guardan en MySQL antes de llegar a las páginas.

La aplicacion nunca consulta API-Football durante una visita publica. Un proceso
protegido descarga los datos, los guarda en `CacheApi` y las paginas leen esa
copia persistida. Si el proveedor no esta listo, el modo `auto` conserva los
datos simulados.

## Preparacion local

1. Regenerar la clave que fue compartida durante las pruebas iniciales.
2. Copiar las variables de `.env.example` a `.env.local`.
3. Completar `APISPORTS_KEY` solamente en `.env.local`.
4. Generar un valor aleatorio de 32 caracteres o mas para `APISPORTS_SYNC_SECRET`.
5. Ejecutar `npm run db:prepare-api` y `npm run db:generate`.
6. Iniciar la aplicacion y abrir `/admin/integracion`.

## Plan y cobertura comprobados

La cuenta Pro comprobada el 22 de julio de 2026 dispone de 7.500 solicitudes
diarias y acceso a la temporada 2026. El catálogo de Paraguay incluye Apertura
`250`, Intermedia `251`, Clausura `252`, Copa Paraguay `501` y Supercopa `961`.
La cobertura se guarda por competición y temporada; una función solo se consulta
cuando el campo correspondiente está habilitado por API-Football.

## Modos

- `recuperar`: actualiza una liga y completa los partidos de los últimos diez días. Es el modo recomendado después de haber tenido el servidor apagado.
- `prueba`: una liga, con cobertura, fixture, tabla, equipos y rankings disponibles.
- `catalogo`: competiciones, temporadas, equipos, selecciones y participantes.
- `selecciones`: agenda, planteles y entrenadores de las categorías paraguayas.
- `planteles`: jugadores, entrenadores y transferencias de clubes activos.
- `internacional`: partidos de clubes de Primera en competiciones internacionales.
- `detalles`: eventos, alineaciones y estadísticas en lotes de hasta 20 partidos.
- `jugadores`: perfiles y estadísticas paginadas según cobertura.
- `historico`: completa todas las temporadas desde el ano indicado hasta el ano actual.
- `paraguay`: ejecuta todos los bloques anteriores de forma incremental.
- `diaria`: competiciones configuradas; reutiliza snapshots vigentes.
- `en-vivo`: una llamada agrupada para las ligas configuradas.

La ruta `POST /api/integracion/sincronizar` exige:

```text
Authorization: Bearer <APISPORTS_SYNC_SECRET>
```

El cuerpo acepta:

```json
{
  "modo": "prueba",
  "ligaId": 250,
  "temporada": 2026,
  "forzar": true
}
```

`GET /api/integracion/estado` solo devuelve datos operativos saneados. Nunca
devuelve la API key ni el secreto de sincronizacion.

## Politica de cuota

- `/status` se consulta antes de sincronizar y no consume la cuota diaria.
- Las descargas normales se detienen al alcanzar la reserva configurada.
- El modo en vivo conserva cinco solicitudes de emergencia.
- Las respuestas vigentes no se vuelven a descargar salvo que `forzar` sea `true`.
- Todos los guardados usan `upsert` por ID externo y pueden repetirse sin duplicar datos.
- Los detalles de partidos se agrupan de veinte en veinte para proteger la cuota.
- Los errores temporales tienen como maximo un reintento.
- Las paginas sirven snapshots expirados antes que consultar al proveedor.

## Programacion futura

En produccion se debe invocar la ruta protegida desde un cron del servidor:

- `catalogo`: una vez al día.
- `planteles`: una vez por semana.
- `jugadores`: una vez al día durante el torneo.
- `diaria`: una vez de madrugada.
- `en-vivo`: cada 15 segundos durante partidos, solamente dentro de la ventana operativa.

### Windows local

La tarea `Nandegol - Marcador en vivo` inicia cada minuto mediante Windows
Script Host para no abrir una consola visible. Cada ejecución realiza cuatro
ciclos separados por 15 segundos:

```text
scripts\sincronizar-en-vivo-windows.vbs
```

Está configurada para funcionar con batería, limitar cada ejecución a cinco
minutos e ignorar una nueva ejecución si la anterior todavía continúa.

### VPS Linux

No se traslada la tarea de Windows. El script Node es multiplataforma y en Linux
se invoca preferiblemente con un `systemd timer` cada 15 segundos. Un cron
tradicional solamente permite una precisión mínima de un minuto:

```cron
* * * * * cd /ruta/nandegol && /usr/bin/npm run sync:live
```

En producción `NANDEGOL_BASE_URL` debe apuntar al dominio interno o público de
Ñandegol y el proceso web debe estar activo antes de habilitar el temporizador.

No se deben usar widgets de API-Sports ni realizar llamadas desde componentes
cliente, ya que ambos escenarios exponen la credencial o multiplican el consumo.
