# Auditoria tecnica integral de Nandegol

**Fecha:** 5 de agosto de 2026  
**Alcance:** codigo fuente, rutas publicas, panel administrador, integracion API-Football, MySQL/Prisma, seguridad, rendimiento, responsive, SEO, accesibilidad, calidad y preparacion para VPS.  
**Estado evaluado:** entorno local de desarrollo en `D:\Web\nandegol`.

## 1. Resumen ejecutivo

Nandegol ya no es solamente una maqueta. Existe una plataforma funcional con App Router, contenido editorial persistente, datos deportivos normalizados en MySQL, sincronizacion controlada con API-Football, detalles de partidos, tabla, estadisticas, mercado, clubes, Copa Paraguay y un panel protegido.

El producto se encuentra en una **fase beta avanzada**, pero todavia no esta listo para exponerse como servicio de produccion sin una etapa de endurecimiento. Los riesgos principales son:

1. La version instalada de Next.js (`16.2.10`) esta por debajo del parche de seguridad recomendado (`16.2.11`).
2. Faltan cabeceras HTTP de seguridad y limitacion de intentos en el acceso administrativo.
3. El proceso web usa credenciales administrativas de MySQL en lugar de un usuario de minimo privilegio.
4. El endpoint publico `/api/integracion/estado` expone demasiada informacion operativa y pesa aproximadamente 352 KB.
5. La sincronizacion en vivo genera miles de registros vacios y no tiene una politica de retencion.
6. El panel tiene modulos completos y otros que siguen siendo demostrativos o parciales.
7. No existen pruebas automatizadas, CI/CD, monitoreo, respaldo verificado ni procedimiento completo de despliegue.
8. La experiencia responsive mejoro, pero aun presenta desbordamiento horizontal y recortes en modulos deportivos.
9. La mayor parte del desarrollo posterior al primer commit sigue sin versionarse en Git.

### Valoracion por area

| Area | Estado | Valoracion |
|---|---|---:|
| Arquitectura frontend | Buena base | 7/10 |
| Experiencia visual desktop | Solida | 8/10 |
| Responsive/mobile | Funcional con defectos | 6/10 |
| Integracion deportiva | Amplia, necesita operacion robusta | 7/10 |
| Base de datos | Bien modelada para la beta | 7/10 |
| Panel administrador | Parcialmente funcional | 6/10 |
| Seguridad | Insuficiente para Internet publico | 4/10 |
| Rendimiento | Aceptable, con respuestas pesadas | 6/10 |
| SEO | Base correcta, incompleto | 6/10 |
| Accesibilidad | Basica, no certificada | 5/10 |
| Pruebas y calidad | Sin automatizacion | 3/10 |
| Operacion en VPS | Documentada parcialmente | 4/10 |

**Evaluacion general estimada: 6/10.** La base de producto es buena; la principal deuda ya no es visual, sino de confiabilidad, seguridad y operacion.

## 2. Evidencia verificada

### Calidad estatica

- `npm run lint`: correcto.
- `npx tsc --noEmit`: correcto.
- `npx prisma validate`: esquema valido.
- No existe script de pruebas ni archivos de prueba detectados.
- No se ejecuto `npm audit`, porque requiere enviar el inventario de dependencias al registro externo. Debe ejecutarse con autorizacion explicita antes del despliegue.
- No se ejecuto un `next build` de produccion para no interferir con el servidor de desarrollo activo y su carpeta `.next`.

### Rutas y tamano inicial aproximado

| Ruta | HTTP | HTML recibido |
|---|---:|---:|
| `/` | 200 | 155 KB |
| `/noticias` | 200 | 57 KB |
| `/partidos` | 200 | 103 KB |
| `/tabla` | 200 | 157 KB |
| `/estadisticas` | 200 | 270 KB |
| `/mercado` | 200 | 225 KB |
| `/copa-paraguay` | 200 | 200 KB |
| `/admin` sin sesion | 307 | redireccion correcta |
| `/api/integracion/estado` | 200 | 352 KB |

En una comprobacion anterior se recorrieron 107 enlaces internos sin encontrar enlaces rotos.

### Estado de MySQL

La conexion efectiva del proyecto usa MySQL en `127.0.0.1:3307`. `DATABASE_URL` conserva una referencia SQLite antigua, pero la aplicacion la ignora y construye su propia URL con `MYSQL_ADMIN_USER` y `MYSQL_ADMIN_PASSWORD`. Esta dualidad es confusa y debe eliminarse.

Volumen actual:

| Recurso | Registros |
|---|---:|
| Noticias | 4 |
| Usuarios administradores | 1 |
| Sesiones | 12 |
| Competiciones externas | 27 |
| Temporadas | 76 |
| Equipos | 149 |
| Jugadores | 2.282 |
| Tecnicos | 150 |
| Transferencias | 6.609 |
| Partidos | 1.984 |
| Cambios editoriales auditados | 22 |
| Snapshots de cache | 1.152 |

El ultimo partido actualizado en la auditoria corresponde a Division Intermedia 2026, finalizado, actualizado el 5 de agosto de 2026. La recuperacion de partidos habia realizado 687 consultas acumuladas en 14 ejecuciones correctas.

## 3. Funcionalidades listas

### Sitio publico

- Header de marca, navegacion desktop, menu mobile y barra inferior mobile.
- Portada con ticker de partidos, noticias, estados vacios y centro deportivo.
- Listado y detalle semantico de noticias.
- Noticias destacadas, ultima hora y publicaciones programadas.
- Fixture y resultados con filtros por temporada, competicion, club, estado y fecha.
- Detalle de partido con eventos, alineaciones sobre cancha y estadisticas traducidas.
- Tabla de posiciones y presentacion resumida para mobile.
- Estadisticas: goleadores, asistidores, tarjetas, arqueros, ataques y defensas.
- Clubes y fichas de jugadores.
- Mercado de pases importado y filtros por clubes paraguayos.
- Seleccion Paraguaya, Libertadores, Sudamericana e Intermedia.
- Copa Paraguay 2026 con resultados manuales y selector historico basado en datos disponibles.
- Compartir noticias mediante Facebook, X, WhatsApp y copiar enlace.
- Formato de fecha paraguayo y criterio de zona horaria GMT-3 incorporados en utilidades del proyecto.

### Backend e integracion

- API key conservada en variables exclusivas del servidor.
- Cliente API con timeout, un reintento, sanitizacion de errores y lectura de cuota.
- Cache persistente; las paginas publicas no consultan API-Football desde el navegador.
- Normalizacion de competiciones, temporadas, equipos, jugadores, tecnicos, transferencias y partidos.
- Persistencia de eventos, alineaciones y estadisticas de partidos.
- Reserva de solicitudes para proteger la cuota diaria.
- Modos de sincronizacion separados por alcance.
- Endpoint de sincronizacion protegido por sesion administrativa o Bearer secreto.
- Ajustes editoriales para corregir sede, horario, marcador, tecnico, estadio, escudo y alineacion sin destruir el dato original.
- Historial de cambios editoriales.
- Nombres aleatorios para archivos subidos y defensa basica contra path traversal al eliminarlos.

### Administracion

- Acceso oculto del menu publico y protegido por sesion.
- Contrasenas derivadas con `scrypt`.
- Cookie `httpOnly`, `sameSite=lax`, expiracion de ocho horas y `secure` en produccion.
- Noticias: crear, editar, eliminar, publicar, destacar, ultima hora, programar, subir imagen y acreditar autor.
- Partidos importados: correcciones editoriales y restauracion del dato de API.
- Alineaciones manuales de respaldo.
- Clubes importados: correccion de tecnico, estadio, ciudad y escudo.
- Fixture local: creacion de partidos usando catalogos de BD.
- Dashboard con resumenes y accesos directos.

## 4. Estado real de las operaciones de API-Football

Todas las opciones visibles en el selector tienen una ruta implementada en el sincronizador y son aceptadas por el endpoint. Eso significa que estan **cableadas**, no que todas esten operativamente certificadas.

| Operacion | Implementada | Ejecucion correcta observada | Evaluacion |
|---|---|---|---|
| Fixture y resultados (`recuperar`) | Si | 14 | Operativa |
| Prueba controlada | Si | 6 | Operativa, con 4 errores historicos |
| Catalogo Paraguay | Si | 2 | Operativa |
| Selecciones paraguayas | Si | 2 | Operativa |
| Planteles y transferencias | Si | 1 | Operativa, costosa: 207 consultas |
| Clubes en copas internacionales | Si | 1 | Operativa |
| Completar detalles | Si | 5 | Operativa, costosa: 415 consultas acumuladas |
| Estadisticas de jugadores | Si | 1 | Operativa |
| Historico desde temporada | Si | 3 | Operativa, costosa: 537 consultas |
| Paraguay completo | Si | 1 completa, 1 parcial | Requiere ejecucion vigilada |
| Sincronizacion diaria | Si | Ninguna registrada | No certificada |
| Partidos en vivo | Si | 5.594 | Operativa con problemas de bitacora |

### Debilidades de sincronizacion

- `IntegrationTester` envia `forzar: true` en cada operacion. Esto invalida el beneficio de cache para acciones manuales y puede consumir cientos de solicitudes innecesarias.
- La exclusion mutua consulta si existe un proceso y luego crea otro registro en operaciones separadas. Dos peticiones simultaneas pueden superar esa comprobacion.
- Hay una ejecucion `en-vivo` que permanece `EN_PROGRESO`; debe existir recuperacion automatica de bloqueos obsoletos.
- Se registraron 5.594 ejecuciones en vivo correctas y 231 errores. Muchas ejecuciones correctas consumieron cero solicitudes, pero igualmente agregaron filas a la base.
- No existe politica automatica de retencion o agregacion de bitacoras.
- `diaria` no cuenta con evidencia de ejecucion exitosa.
- Los modos masivos no ofrecen previsualizacion de costo ni confirmacion del numero estimado de consultas.
- La recuperacion solo cubre una ventana reciente. Para periodos largos apagados se necesita un trabajo incremental con cursor y checkpoint.
- La cobertura final de goleadores, arqueros, alineaciones o Copa Paraguay depende de lo que API-Football habilite para cada liga y temporada. El sistema debe presentar claramente dato no disponible, sin inventarlo.

## 5. Hallazgos de seguridad

### Criticos antes de publicar

#### S1. Dependencias con parche de seguridad pendiente

El proyecto usa Next.js `16.2.10`. La comunicacion oficial de julio de 2026 recomienda actualizar a `16.2.11` para corregir cuatro vulnerabilidades HIGH y cinco MEDIUM. React instalado es `19.2.4`; la version oficial mas reciente observada es `19.2.7`.

**Accion:** actualizar Next.js, `eslint-config-next`, React y React DOM en una rama; ejecutar lint, tipos, pruebas, build y smoke tests.

Fuentes: [Next.js July 2026 Security Release](https://nextjs.org/blog), [advisories oficiales de Next.js](https://github.com/vercel/next.js/security/advisories), [versiones oficiales de React](https://react.dev/versions).

#### S2. Cuenta MySQL con privilegios excesivos

`src/lib/mysql-url.ts` exige `MYSQL_ADMIN_USER` y la aplicacion reutiliza esa cuenta para todas las consultas. En una VPS, una vulnerabilidad de aplicacion tendria el alcance del administrador de MySQL.

**Accion:** crear `nandegol_app` con permisos limitados sobre la base `nandegol`; reservar una cuenta de migracion para despliegues. La aplicacion debe consumir una unica `DATABASE_URL`.

#### S3. Acceso administrativo sin proteccion contra fuerza bruta

Cada intento invalido ejecuta `scrypt`, operacion deliberadamente costosa. No hay rate limit, bloqueo temporal, CAPTCHA adaptativo ni registro de IP. Esto permite fuerza bruta y agotamiento de CPU.

**Accion:** limitar por IP y correo, aplicar espera creciente, registrar intentos, alertar por anomalias y considerar MFA para administradores.

#### S4. Endpoint operativo publico

`GET /api/integracion/estado` no exige sesion. Expone snapshots, ejecuciones y estado de la integracion en una respuesta de aproximadamente 352 KB.

**Accion:** protegerlo con `requerirAdmin`/sesion, devolver solo resumen paginado y nunca claves internas de cache.

### Altos

#### S5. Ausencia de cabeceras de seguridad

No se configuran CSP, `X-Content-Type-Options`, proteccion de framing, `Referrer-Policy`, `Permissions-Policy` ni HSTS.

**Accion:** definir cabeceras en Next o Nginx. CSP debe probarse inicialmente en modo report-only para no romper fuentes, imagenes y scripts.

#### S6. Roles declarados pero no autorizados

La BD conserva `rol`, pero `requerirAdmin()` solo verifica una sesion valida. Administrador, editor, periodista y cargador de estadisticas tendrian el mismo poder.

**Accion:** crear permisos por recurso y accion, y verificarlos dentro de cada Server Action y route handler.

#### S7. Inicializacion publica del primer administrador

Mientras no exista usuario, cualquier visitante puede crear el primero. Si la VPS queda expuesta antes del bootstrap, un tercero puede apropiarse del panel.

**Accion:** crear el primer administrador por CLI/seed con token temporal, o exigir un secreto de instalacion de un solo uso.

#### S8. Validacion de imagenes insuficiente

Se confia en `File.type`; no se inspeccionan magic bytes ni se reprocesa el archivo. El contenido se guarda directamente en `public/uploads`.

**Accion:** validar firma real, decodificar y reexportar la imagen, eliminar metadatos, limitar dimensiones y servir desde almacenamiento de objetos o volumen persistente.

#### S9. Sin proteccion explicita CSRF para operaciones administrativas sensibles

`SameSite=Lax` reduce riesgo, y Server Actions agregan defensas de origen, pero no se ha documentado ni probado una politica CSRF completa para el endpoint JSON y operaciones destructivas.

**Accion:** validar `Origin`/`Host`, mantener secretos fuera del navegador, usar confirmacion reforzada para eliminaciones y probar ataques cross-site.

### Medios

- URLs de imagen aceptan HTTP, generando contenido mixto en HTTPS.
- Slugs, textos y enumeraciones no tienen validacion estructurada uniforme ni limites consistentes.
- El limite global de Server Actions es 7 MB, ampliando el impacto de solicitudes maliciosas.
- Las sesiones expiradas no se eliminan automaticamente; ya existen 12 para un solo usuario.
- `public/uploads/clubes` no esta ignorado como `public/uploads/noticias` y puede terminar versionado por error.
- Los mensajes internos del endpoint pueden revelar detalles de red o proveedor al administrador; deben registrarse en servidor con un mensaje de UI mas controlado.
- No hay politica de rotacion de API key, secreto de sincronizacion ni credenciales MySQL.

## 6. Panel administrador: cobertura funcional

| Modulo | Crear | Editar | Eliminar | Persistencia real | Estado |
|---|---:|---:|---:|---:|---|
| Noticias | Si | Si | Si | MySQL | Completo para beta |
| Partidos importados | No | Ajuste editorial | Restablecer ajuste | MySQL | Bueno |
| Alineaciones manuales | Si | Si | Si | MySQL | Bueno |
| Fixture local | Si | No | No | MySQL | Parcial |
| Tabla | No | No | No | Archivo simulado | Pendiente |
| Estadisticas admin | No | No | No | Archivo simulado | Pendiente |
| Clubes importados | No | Ajuste editorial | Restablecer ajuste | MySQL | Bueno |
| Clubes locales | Accion existente, UI no principal | No | No | MySQL | Parcial |
| Jugadores locales | Si | No | No | MySQL | Parcial |
| Mercado local | Si | No | No | MySQL | Parcial |
| Sincronizacion | Ejecutar | No aplica | No aplica | MySQL/API | Amplia, mejorar UX y control |

### Pendientes del panel

- Sustituir `src/data/standings.ts`, `matches.ts` y `players.ts` en administracion de tabla/estadisticas.
- Recalcular tabla desde partidos finalizados, con vista previa y transaccion.
- Administrar eventos deportivos manuales con historial y deshacer.
- Editar/eliminar fixture, jugadores y transferencias.
- Gestionar usuarios, roles, sesiones activas y restablecimiento de contrasena.
- Mostrar progreso de sincronizacion fuera de la peticion HTTP; los trabajos largos deben ir a una cola.
- Confirmar operaciones masivas indicando alcance y cuota estimada.
- Paginar listados grandes y permitir busqueda consistente.
- Evitar formularios libres cuando existe un catalogo de equipos, jugadores, estadios, competiciones y estados.

## 7. Arquitectura y mantenibilidad

### Fortalezas

- Separacion entre datos externos normalizados y ajustes editoriales.
- Tipos TypeScript y esquema Prisma coherente.
- Componentes reutilizables por dominio.
- Proveedor simulado disponible como contingencia.
- Las paginas publicas consultan la BD/cache y no la API externa.
- Uso correcto de Server Components en gran parte del portal.

### Debilidades

- `sincronizador.ts` supera 47 KB y concentra catalogos, equipos, planteles, fixtures, detalles, rankings, cuota y bitacora.
- `src/app/admin/actions.ts` supera 23 KB y mezcla noticias, partidos, clubes, jugadores, mercado, uploads y auditoria.
- Conviven modelos locales (`Club`, `Jugador`, `Partido`) y externos (`EquipoExterno`, `JugadorExterno`, `PartidoExterno`) sin un contrato de dominio unificado. Esto explica por que algunos paneles leen datos simulados o catalogos diferentes.
- La configuracion de BD mantiene `DATABASE_URL=file:dev.db`, mientras el runtime fuerza MySQL por otra via.
- El flujo recomendado de produccion debe usar migraciones versionadas, no `prisma db push`.
- Solo existe un commit base; el gran arbol de cambios sin commit dificulta recuperar, revisar y desplegar.

### Refactor recomendado

1. Separar el sincronizador en servicios: catalogo, fixtures, detalles, planteles, rankings, transferencias y cuota.
2. Crear una capa de casos de uso: `SincronizarCompeticion`, `CorregirPartido`, `PublicarNoticia`, `RecalcularTabla`.
3. Unificar DTO publicos para que el frontend no conozca si el origen es API o manual.
4. Adoptar validacion de entrada con esquemas, por ejemplo Zod, en Server Actions y endpoints.
5. Reemplazar procesos largos en request/response por una cola persistente con estados `pendiente`, `ejecutando`, `completo`, `parcial`, `fallido`.

## 8. Frontend, responsive y experiencia de usuario

### Listo

- Identidad visual reconocible y consistente.
- Jerarquia deportiva clara, buen contraste general y navegacion conocida.
- Motion y Swiper se usan con moderacion.
- Desktop presenta una portada densa y profesional.
- Navegacion inferior mobile facilita Inicio, Resultados, Estadisticas y Busqueda.
- Estados vacios evitan que datos ficticios reaparezcan cuando no hay noticias.

### Problemas observados

- En 390 px aparecen desplazamientos horizontales nativos en la franja superior y grupos de pestanas.
- `MatchTicker` y algunas tarjetas recortan nombres, estado o controles laterales.
- Hay demasiadas navegaciones simultaneas en mobile: topbar desplazable, hamburguesa y barra inferior. Debe definirse una prioridad clara.
- Algunas tablas siguen necesitando scroll horizontal para detalle completo; la tabla resumida debe ser el comportamiento consistente en todos los modulos.
- Las respuestas iniciales de estadisticas, mercado, Copa Paraguay y algunas paginas internacionales son grandes.
- Filtros y listados largos necesitan panel colapsable y resumen de filtros activos.
- Los estados de carga, error y reintento no son uniformes.

### Mejoras recomendadas

- Eliminar overflow global; permitir desplazamiento solo dentro del control que realmente lo necesita.
- En mobile fijar el partido en vivo y mostrar una sola tarjeta programada por vista con flechas accesibles.
- Reducir densidad de datos inicial y paginar/segmentar por jornada o pestana.
- Reservar ubicaciones publicitarias con componentes `AdSlot` estables para evitar saltos de layout.
- Medir Core Web Vitals reales en produccion y no solo tamano HTML.
- Respetar `prefers-reduced-motion` en todas las animaciones.
- Agregar skeletons con dimensiones estables para ticker, portada, tabla y detalle en vivo.

## 9. Rendimiento

### Riesgos

- `/api/integracion/estado` y varias paginas entregan demasiado contenido en la primera respuesta.
- Noticias usan `<img>` en lugar de `next/image`, perdiendo optimizacion, dimensiones calculadas y formatos adaptativos.
- Consultas de mercado cargan multiples veces el limite solicitado antes de filtrar.
- Datos JSON extensos de eventos, alineaciones y estadisticas se guardan como `LongText`; es valido para la beta, pero dificulta consultas analiticas e indices.
- El polling en vivo y la bitacora crecen aunque no haya partidos.
- No se observaron politicas de compresion y cache del proxy de produccion porque la VPS aun no esta configurada.

### Objetivos sugeridos

- LCP mobile menor de 2,5 s en percentil 75.
- INP menor de 200 ms.
- CLS menor de 0,1.
- HTML inicial preferentemente menor de 100 KB en paginas de listado.
- Endpoint de estado menor de 20 KB y paginado.
- Consultas publicas habituales por debajo de 300 ms desde la VPS.

## 10. SEO y contenido

### Listo

- Metadata nativa en las paginas principales.
- Metadata dinamica para noticias, clubes, jugadores y partidos.
- `lang="es-PY"`, Open Graph y Twitter Card globales.
- Titulos y descripciones amigables.

### Pendiente

- `metadataBase` esta fijado a `https://nandegol.local`; debe salir de `NANDEGOL_BASE_URL` y apuntar al dominio final.
- No se detectaron `sitemap.ts`, `robots.ts` ni manifest.
- Falta JSON-LD para `NewsArticle`, `SportsEvent`, `SportsTeam`, `Person` y breadcrumbs.
- El area administrativa completa debe emitir `noindex, nofollow`, no solo la pagina de acceso.
- Definir canonical por pagina y estrategia para filtros con query string.
- Crear pagina 404 editorial y manejo 500 consistente.
- Agregar politicas de privacidad, terminos, cookies, autoria y correcciones editoriales.
- El formulario de contacto no es funcional.

## 11. Accesibilidad

La revision fue estatica y visual; no se ejecuto una auditoria automatizada con axe ni pruebas completas con lector de pantalla.

Hallazgos:

- Existen varios `aria-label` en botones de icono, una buena base.
- Varias imagenes de escudos usan `alt=""`; es correcto cuando son decorativas, pero debe revisarse contexto por contexto.
- Pestanas y dialogos se apoyan en Radix/shadcn, lo que aporta semantica de teclado.
- El overflow horizontal mobile perjudica navegacion por zoom y teclado.
- Debe verificarse contraste de textos azul grisaceo pequenos y badges.
- Falta enlace visible al enfocar para saltar al contenido principal.
- Los formularios usan wrappers de etiqueta, pero deben asociar explicitamente `label` e `id`.
- Los mensajes posteriores a Server Actions y sincronizacion necesitan `aria-live`.
- Cancha, eventos y estadisticas deben conservar una alternativa textual completa.

**Meta:** WCAG 2.2 nivel AA para rutas publicas y administrativas.

## 12. Operacion y despliegue en VPS

### Arquitectura recomendada

```text
Internet
  -> Nginx (TLS, compresion, cabeceras, rate limit)
  -> Next.js (usuario Linux sin privilegios, systemd/PM2)
  -> MySQL 8 (solo red privada/local, usuario de minimo privilegio)
  -> almacenamiento persistente de imagenes

systemd timers / cola de trabajos
  -> sincronizacion diaria
  -> recuperacion incremental
  -> ventana en vivo cada 15-30 s
  -> limpieza de cache, sesiones y bitacoras
```

### Pendientes obligatorios

- Archivo de servicio `systemd` para Next.js y workers.
- Timers separados para diario, recuperacion y vivo.
- Nginx con HTTPS, HTTP/2 o HTTP/3, limites y cabeceras.
- Firewall: publicar solo 80/443 y SSH restringido; MySQL no debe quedar publico.
- Backup diario cifrado de MySQL y prueba mensual de restauracion.
- Volumen persistente o S3 compatible para uploads.
- Endpoint privado de health/readiness que compruebe app, MySQL y antiguedad de sincronizacion.
- Monitoreo de errores, latencia, disco, memoria, cuota y ultimo sync exitoso.
- Alertas cuando una competicion quede atrasada o haya ejecucion parcial.
- Rotacion de logs y retencion de `EjecucionSincronizacion`.
- Secretos fuera del repositorio y permisos de archivo restrictivos.
- Flujo de migracion `prisma migrate deploy` previo al arranque.
- Rollback de aplicacion y base documentado.

## 13. Calidad, pruebas y observabilidad

### Pruebas prioritarias

1. Unitarias para calculo de tabla: victoria, empate, desempates y ultimos cinco.
2. Unitarias para normalizadores de todos los estados y eventos de API-Football.
3. Integracion para publicacion programada, edicion y eliminacion de noticias.
4. Integracion de autenticacion, expiracion, roles y rate limit.
5. Integracion para ajustes editoriales que sobreviven a una sincronizacion.
6. Contrato para cada modo de sincronizacion usando fixtures JSON anonimizados.
7. E2E: portada, filtros, detalle de partido, compartir noticia y CRUD administrativo.
8. Visual regression en 390, 768, 1366 y 1920 px.
9. Accesibilidad automatizada por ruta critica.
10. Pruebas de recuperacion despues de varios dias sin servidor.

### CI minimo en GitHub Actions

Cada pull request debe ejecutar:

```text
npm ci
npm run lint
npx tsc --noEmit
npx prisma validate
npm test
npm run build
smoke tests
```

Agregar escaneo de secretos, revision de dependencias y proteccion de la rama principal.

## 14. Hoja de ruta priorizada

### P0 - Antes de conectar la VPS a Internet

- Actualizar Next.js/React y revisar advisories.
- Crear usuario MySQL de minimo privilegio y unificar `DATABASE_URL`.
- Proteger `/api/integracion/estado`.
- Agregar rate limit al login y sincronizacion.
- Configurar cabeceras de seguridad y HTTPS.
- Corregir bootstrap del primer admin.
- Crear backups y validar restauracion.
- Mover uploads a almacenamiento persistente y validar archivos reales.
- Hacer commits pequenos de todo el trabajo actual y crear una etiqueta de beta.

### P1 - Estabilidad operativa

- Implementar cola de sincronizacion con lock atomico y checkpoints.
- Quitar `forzar: true` por defecto; ofrecer accion explicita para ignorar cache.
- Certificar el modo diario y cada operacion masiva.
- Limpiar ejecuciones en vivo vacias y sesiones expiradas.
- Monitoreo, healthcheck y alertas de datos atrasados.
- Pruebas de calculos, sincronizacion, auth y CRUD.
- Completar admin de tabla, estadisticas, fixture, jugadores y mercado.

### P2 - Producto y crecimiento

- Resolver overflow y recortes mobile.
- Optimizar imagenes, payloads y paginacion.
- SEO estructurado, sitemap, robots y canonical.
- Formulario de contacto funcional con proteccion anti-spam.
- Roles y permisos reales.
- Espacios publicitarios estables, consentimientos y analitica respetuosa.
- Politicas legales y flujo editorial de correcciones.

### P3 - Evolucion

- Estadisticas historicas y comparadores.
- Notificaciones de partidos y noticias.
- Busqueda indexada.
- CDN para imagenes.
- Panel de calidad de datos y conciliacion API/editorial.
- Separar worker de sincronizacion del servidor web cuando aumente el trafico.

## 15. Criterios para declarar la primera version productiva

Nandegol puede considerarse listo para produccion cuando:

- No haya hallazgos criticos o altos abiertos.
- Build de produccion, lint, tipos, pruebas y smoke tests pasen en CI.
- El sitio funcione sin overflow a 390 px y sin regresiones en desktop.
- El login tenga rate limit y el panel permisos aplicados.
- Ningun endpoint operativo sea publico sin necesidad.
- MySQL use minimo privilegio, backup automatizado y restauracion ensayada.
- La sincronizacion diaria y en vivo tenga locks atomicos, reintentos, alertas y retencion.
- El dominio, HTTPS, metadata, sitemap y robots sean definitivos.
- Las imagenes sobrevivan a redeploys.
- Exista una guia de incidente, rollback y rotacion de secretos.

## 16. Conclusion

Nandegol tiene una base convincente: identidad propia, cobertura deportiva amplia, datos persistentes y una arquitectura API -> normalizacion -> MySQL/cache -> vistas publicas/admin correctamente encaminada. La plataforma ya demuestra valor real.

La siguiente etapa no deberia agregar mas secciones antes de estabilizar lo existente. La mejor inversion inmediata es convertir esta beta funcional en un sistema operable: seguridad, trabajos de sincronizacion confiables, panel completamente conectado, pruebas, monitoreo y despliegue reproducible. Con los puntos P0 y P1 resueltos, el proyecto queda en condiciones razonables para una beta publica controlada.
