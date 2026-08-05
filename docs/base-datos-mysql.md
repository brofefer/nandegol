# Base de datos MySQL local

Nandegol utiliza Prisma ORM sobre MySQL. En desarrollo, la base se llama
`nandegol` y el servidor detectado escucha en `127.0.0.1:3307`.

## Variables locales

Las credenciales se guardan solamente en `.env.local`:

```text
MYSQL_ADMIN_USER
MYSQL_ADMIN_PASSWORD
MYSQL_HOST
MYSQL_PORT
```

`src/lib/mysql-url.ts` codifica usuario y contrasena antes de construir la URL.
Ni la clave ni la URL resultante se envian al navegador.

## Comandos

- `npm run db:push`: sincroniza el esquema durante el prototipado local.
- `npx prisma migrate deploy`: aplica migraciones versionadas en una VPS.
- `npx prisma studio`: abre un explorador visual de la base MySQL.
- `npm run db:migrate:mysql`: copia SQLite a un destino MySQL vacio; no se debe
  repetir sobre una base que ya contiene los mismos registros.

El archivo `prisma/dev.db` y su respaldo se conservan temporalmente como fuente
de auditoria, pero la aplicacion ya no los utiliza.
