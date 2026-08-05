# Administración editorial

El flujo operativo de Ñandegol es:

```text
API-Football
  -> sincronización controlada
  -> datos normalizados en MySQL y snapshots en CacheApi
  -> ajustes editoriales con historial
  -> páginas públicas y panel administrador
```

## Primer acceso

La consola no se enlaza desde el sitio público y sus páginas no se indexan. La
ruta de acceso es `/acceso-nandegol`. Cuando no existe ningún usuario, permite
crear el primer Administrador. Los accesos posteriores muestran solamente el
inicio de sesión.

La contraseña se almacena con `scrypt`, salt aleatorio y hash. La cookie es
`HttpOnly`, `SameSite=Lax` y usa `Secure` en producción. El token completo nunca
se guarda en MySQL: la tabla `SesionAdmin` conserva solo SHA-256.

## Correcciones

Los registros importados no se sobrescriben manualmente. Una corrección crea un
registro en `AjustePartidoExterno` o `AjusteEquipoExterno`; las lecturas públicas
aplican esa capa por encima de API-Football. Así, una nueva sincronización puede
actualizar el origen sin borrar la decisión editorial.

Cada modificación requiere motivo y crea una entrada en `CambioEditorial` con
usuario, fecha, valores anteriores y posteriores. El botón **Restablecer API**
elimina el ajuste, no el partido ni el equipo.
