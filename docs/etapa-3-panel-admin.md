# Etapa 3: Panel administrador funcional

## Principio principal

El panel administrador no debe depender de texto libre para datos que ya existen como entidades del sistema. Esto evita errores de tipeo, nombres duplicados e incoherencias entre partidos, tabla, estadísticas y mercado.

## Datos que deben salir de listas de BD

- Competición
- Club local
- Club visitante
- Club de un jugador
- Jugador de un evento
- Jugador asistidor
- Club origen en mercado
- Club destino en mercado
- Estado de partido
- Posición de jugador
- Estado de transferencia
- Categoría de noticia

## Datos que sí pueden ser texto libre

- Título de noticia
- Bajada de noticia
- Cuerpo de noticia
- Observaciones de partido
- Fuente de mercado
- Figura del partido, hasta que se conecte a jugadores
- Estadio, aunque luego puede pasar a catálogo

## Arquitectura actual

La base local usa SQLite con Prisma Client.

Archivos relevantes:

- `prisma/schema.prisma`: modelo relacional.
- `prisma/seed.mjs`: crea tablas locales y carga datos iniciales.
- `src/lib/db.ts`: cliente Prisma compartido.
- `src/lib/admin-data/catalogos.ts`: consultas de catálogos para admin.
- `src/lib/admin-data/opciones.ts`: listas controladas de estados, posiciones y categorías.
- `src/app/admin/actions.ts`: server actions para guardar datos.

## Nota técnica

En esta máquina, `prisma db push` no pudo ejecutar el schema engine de Prisma, aunque el schema valida correctamente. Para no frenar el desarrollo, el seed crea las tablas con SQL compatible y luego usa Prisma Client para insertar los datos.

Cuando el proyecto pase a una base definitiva como PostgreSQL, se puede volver al flujo normal de migraciones Prisma.

## Próximo paso recomendado

Completar edición y eliminación con confirmación visual:

- Editar noticia
- Eliminar noticia
- Editar club
- Eliminar o desactivar club
- Editar jugador
- Desactivar jugador
- Editar movimiento de mercado
- Eliminar movimiento
- Cargar eventos de partido desde selects de club/jugador

