# Convenciones de código de Ñandegol

Este proyecto puede usar español en nombres y comentarios cuando eso ayude a entender mejor el dominio deportivo/editorial de Ñandegol.

## Regla general

- Las palabras reservadas de TypeScript, React y Next.js se mantienen en inglés porque el lenguaje lo exige: `function`, `type`, `export`, `import`, `return`, `const`, `async`.
- Los nombres propios del dominio pueden escribirse en español cuando sean claros: `partidos`, `tabla`, `estadisticas`, `clubes`, `jugadores`, `goleadores`, `asistidores`.
- Los nombres de componentes pueden mantenerse en inglés si ya forman parte de una convención común del frontend: `Header`, `Footer`, `Card`, `Tabs`, `Button`.
- Las funciones nuevas de negocio pueden usar español si el archivo es propio de Ñandegol: `obtenerPartidos`, `calcularTabla`, `actualizarTablaTrasPartido`.
- Los comentarios deben explicar intención, reglas de negocio o decisiones importantes. No deben repetir lo obvio.

## Comentarios recomendados

Usar comentarios cuando:

- Una función aplica reglas deportivas, por ejemplo puntos, diferencia de goles o desempates.
- Un bloque prepara integración futura con API, backend o base de datos.
- Un componente tiene una responsabilidad especial dentro del portal.
- Hay una transformación de datos externa al formato interno de Ñandegol.

Evitar comentarios como:

```ts
// Crea una constante
const puntos = 3;
```

Preferir comentarios útiles:

```ts
// La tabla se ordena como en el reglamento: puntos, diferencia de goles,
// goles a favor y, como último criterio estable, nombre del club.
```

## Criterio para la etapa 2

Para partidos, tabla y estadísticas vamos a priorizar nombres y comentarios en español porque son reglas centrales del producto.

Ejemplo de dirección:

```ts
export function actualizarTablaTrasPartido(partido: Match, tabla: Standing[]) {
  // Solo los partidos finalizados deben impactar en posiciones y estadísticas.
}
```

## Compatibilidad

Aunque usemos español en el dominio, mantendremos compatibilidad con APIs externas mediante adaptadores. La API puede devolver campos en inglés, pero Ñandegol debe normalizarlos a tipos propios antes de mostrarlos.

