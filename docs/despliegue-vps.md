# Despliegue en VPS

## Antes que nada: el problema de mayúsculas en los nombres de tabla

**No restaures el volcado de Windows directamente sobre un MySQL de Linux.** La
aplicación deja de funcionar por completo si lo hacés.

Por qué: MySQL en Windows usa `lower_case_table_names=1` y guarda los nombres de
tabla en minúsculas. En esta instalación de desarrollo las tablas están como
`partidoexterno`, `usuarioadmin`, etc., aunque las migraciones las declaran en
PascalCase (`CREATE TABLE \`PartidoExterno\``). En Windows eso da igual porque la
comparación no distingue mayúsculas.

En Linux el valor por defecto es `lower_case_table_names=0` y **sí** distingue.
Prisma consulta `PartidoExterno`, MySQL solo encuentra `partidoexterno`, y toda
consulta falla con "table doesn't exist".

Para comprobar de qué lado estás:

```sql
SELECT @@lower_case_table_names;
SELECT table_name FROM information_schema.tables WHERE table_schema = 'nandegol' LIMIT 5;
```

### Opción recomendada: migraciones en la VPS, datos por separado

Es la más limpia y la que deja el esquema idéntico al que declara el proyecto.

```bash
# 1. Base vacía
mysql -u root -p -e "CREATE DATABASE nandegol CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Esquema desde las migraciones (crea las tablas en PascalCase)
npx prisma migrate deploy

# 3. Usuario de mínimo privilegio
node scripts/crear-usuario-app.mjs --mostrar-sql   # imprime el SQL a ejecutar
```

Para traer los datos hay un detalle: el volcado generado en Windows lleva los
nombres de tabla en minúsculas también dentro de los `INSERT`, así que no encaja
con las tablas PascalCase que acaba de crear `migrate deploy`.

La forma limpia de resolverlo es generar el volcado **con los nombres correctos
desde el origen**, indicando las tablas explícitamente. En Windows MySQL acepta
cualquier grafía y las escribe tal como se las nombra:

```bash
# En la máquina de desarrollo. Listar las tablas en PascalCase, como las declara
# el esquema, para que los INSERT salgan con esa grafía.
mysqldump -h 127.0.0.1 -P 3307 -u root -p \
  --no-create-info --skip-triggers --complete-insert \
  --default-character-set=utf8mb4 \
  nandegol Competicion Club Jugador CompeticionExterna TemporadaCompeticionExterna \
  EquipoExterno JugadorExterno PlantelEquipoExterno EntrenadorExterno \
  EquipoEntrenadorExterno TransferenciaExterna PartidoExterno \
  ParticipacionEquipoExterna Partido EventoPartido Noticia Transferencia CacheApi \
  AjustePartidoExterno AjusteEquipoExterno UsuarioAdmin CambioEditorial \
  > datos.sql
```

Se omiten a propósito `SesionAdmin`, `IntentoAcceso`, `TrabajoSincronizacion`,
`BloqueoSincronizacion` y `EjecucionSincronizacion`: son estado operativo de
desarrollo y no aporta nada llevarlo a producción.

Luego, en la VPS:

```bash
mysql -u root -p nandegol < datos.sql
```

Conviene comprobar los conteos después de importar, con las mismas tablas que
verifica el script de respaldo.

### Opción alternativa: MySQL de la VPS en modo insensible

Si preferís restaurar el volcado completo tal cual, hay que configurar
`lower_case_table_names=1` en la VPS **antes de inicializar el directorio de
datos**. No se puede cambiar después: MySQL no arranca si el valor difiere del
que tenía al crearse la base.

```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
lower_case_table_names=1
```

Con eso el volcado de Windows restaura y funciona igual que en desarrollo.

## Arquitectura

```text
Internet
  -> Nginx (TLS, compresion, cabeceras, rate limit)
  -> Next.js (usuario sin privilegios, systemd)
  -> MySQL 8 (solo local, usuario de minimo privilegio)
  -> volumen persistente para public/uploads
```

## Variables de entorno

Van en `/srv/nandegol/.env.production`, con permisos `600` y propietario del
usuario de servicio.

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión de la aplicación. Usuario de mínimo privilegio |
| `DATABASE_URL_ADMIN` | Solo migraciones y respaldos. Con permisos de DDL |
| `APISPORTS_KEY` | Clave de API-Football |
| `APISPORTS_SYNC_SECRET` | Autoriza las rutas operativas y los timers |
| `NANDEGOL_BASE_URL` | Dominio final. Define `metadataBase`, sitemap y robots |
| `NANDEGOL_SECRETO_INSTALACION` | Solo para crear el primer administrador. **Quitarla después** |
| `NANDEGOL_HORAS_SIN_SINCRONIZAR` | Umbral de `/api/salud` para informar atraso |

## Tareas programadas

Las unidades están en `scripts/systemd/`. Ver el README de esa carpeta.

| Timer | Cada | Qué hace |
|---|---|---|
| `nandegol-vivo` | 15 s | Minuto a minuto de partidos en juego |
| `nandegol-diaria` | 15 min | Refresca fixture y abre la ventana de alineaciones |
| `nandegol-cola` | 10 min | Procesa trabajos encolados |
| `nandegol-respaldo` | diario 03:30 | Volcado con rotación de 7 |
| `nandegol-limpieza` | diario 05:00 | Retención de bitácoras y sesiones |

El intervalo de 15 minutos del ciclo diario no es arbitrario: la ventana de
alineaciones dura 30 minutos (de 45 a 15 antes del inicio), así que ese intervalo
garantiza entrar en ella. Cuando no hay partidos cerca el modo no consume cuota.

## Respaldos

El timer diario deja las copias en `prisma/backups`, que está en el mismo disco
que la base. **Eso no protege contra falla de disco.** Hay que copiarlas fuera:

```bash
# Ejemplo con rsync a otro host
rsync -az --delete /srv/nandegol/prisma/backups/ respaldo@otro-host:/respaldos/nandegol/
```

Y verificar la restauración de tanto en tanto:

```bash
node scripts/respaldar-mysql.mjs --verificar
```

Restaura en una base temporal, compara los conteos y la elimina. Un respaldo que
nunca se restauró no es un respaldo.

## Monitoreo

```bash
curl -H "Authorization: Bearer $APISPORTS_SYNC_SECRET" https://DOMINIO/api/salud
```

Devuelve `503` solo si MySQL no responde. Una sincronización atrasada informa
`degradado` con `200`, porque el sitio sigue sirviendo lo último que tiene
guardado.

## Pendiente

- CSP en modo bloqueante: hoy es `Report-Only`. Requiere nonces en `proxy.ts`, y
  eso obliga a render dinámico en todas las rutas.
- Nginx: configuración de TLS, compresión y rate limit.
- Firewall: publicar solo 80/443 y SSH restringido. MySQL no debe quedar expuesto.
- Rollback de aplicación y de base documentado.
