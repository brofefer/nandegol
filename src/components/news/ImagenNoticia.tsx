import Image from "next/image";

/**
 * Imagen de una noticia, optimizada cuando se puede hacerlo sin abrir el
 * optimizador.
 *
 * Las imagenes subidas desde el panel se sirven desde este mismo dominio y pasan
 * por next/image: se convierten a formatos modernos, se redimensionan al tamaño
 * que realmente ocupan y se cargan con prioridad solo donde corresponde.
 *
 * Las URLs externas quedan con una etiqueta img comun. Un editor puede indicar
 * cualquier host https, y habilitar eso en remotePatterns convertiria el
 * optimizador en un proxy capaz de descargar y servir imagenes de cualquier
 * origen a pedido de un tercero. No vale el ahorro de bytes.
 *
 * El contenedor debe ser position: relative con alto definido, porque se usa fill.
 */
export function ImagenNoticia({
  src,
  alt,
  prioridad = false,
  sizes,
  className = "object-cover transition duration-700 group-hover:scale-105",
}: {
  src: string;
  alt: string;
  prioridad?: boolean;
  sizes: string;
  className?: string;
}) {
  const esLocal = src.startsWith("/");

  if (!esLocal) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`h-full w-full ${className}`} loading={prioridad ? "eager" : "lazy"} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={prioridad}
      className={className}
    />
  );
}
