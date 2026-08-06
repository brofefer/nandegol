/**
 * Inserta datos estructurados con el escape aplicado.
 *
 * JSON.stringify no neutraliza el cierre de etiqueta: un titulo de noticia que
 * contenga "</script>" cerraria el bloque e inyectaria HTML en la pagina. Por eso
 * "<" se reemplaza por su equivalente unicode, y por eso el escape vive aca y no
 * en cada llamada, donde es facil olvidarlo.
 */
export function JsonLd({ datos }: { datos: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
