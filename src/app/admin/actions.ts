"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { requerirPermiso, tienePermiso } from "@/lib/admin/auth";
import {
  eliminarImagenLocalClub,
  eliminarImagenLocalNoticia,
  guardarImagenClub,
  guardarImagenNoticia,
  validarUrlImagen,
} from "@/lib/admin/imagenes";
import { buscarEstadioParaguayo } from "@/lib/admin-data/estadios";

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

function numeroOpcional(formData: FormData, campo: string) {
  const valor = texto(formData, campo);
  return valor === "" ? null : Number(valor);
}

const rutasNoticias = ["/", "/noticias", "/copa-de-primera", "/intermedia", "/seleccion-paraguaya", "/libertadores", "/sudamericana", "/mercado", "/opinion", "/videos"];

function revalidarNoticias(...slugs: string[]) {
  revalidatePath("/admin/noticias");
  rutasNoticias.forEach((ruta) => revalidatePath(ruta));
  slugs.filter(Boolean).forEach((slug) => revalidatePath(`/noticias/${slug}`));
}

function calcularPublicacion(
  formData: FormData,
  puedePublicar: boolean,
  anterior?: { estado: string; publicarEn: Date | null; createdAt: Date },
) {
  const estado = texto(formData, "estado") || "BORRADOR";
  if (!['BORRADOR', 'PUBLICADO', 'PROGRAMADO'].includes(estado)) throw new Error("El estado editorial no es válido.");

  // El estado llega en el formulario, asi que el permiso de edicion no alcanza:
  // sin este control un periodista publicaria enviando estado=PUBLICADO. Quien
  // no puede publicar tampoco puede despublicar, de modo que editar una nota ya
  // publicada conserva su estado en lugar de bajarla.
  if (!puedePublicar) {
    const estadoAnterior = anterior?.estado ?? "BORRADOR";
    if (estado !== estadoAnterior) {
      throw new Error("Tu rol no habilita cambiar el estado de publicación de una noticia.");
    }
    return { estado: estadoAnterior, publicarEn: anterior?.publicarEn ?? null };
  }

  if (estado === "PROGRAMADO") {
    const valor = texto(formData, "publicarEn");
    if (!valor) throw new Error("Indica la fecha y hora de publicación.");
    // El panel editorial trabaja en hora paraguaya (UTC-3).
    const publicarEn = new Date(`${valor}:00-03:00`);
    if (Number.isNaN(publicarEn.getTime()) || publicarEn <= new Date()) throw new Error("La programación debe tener una fecha futura.");
    return { estado, publicarEn };
  }
  if (estado === "PUBLICADO") {
    const publicarEn = anterior?.estado === "PUBLICADO" ? anterior.publicarEn ?? anterior.createdAt : new Date();
    return { estado, publicarEn };
  }
  return { estado, publicarEn: null };
}

export async function crearNoticia(formData: FormData) {
  const usuario = await requerirPermiso("noticias.crear");
  const titulo = texto(formData, "titulo");
  const slug = texto(formData, "slug") || slugify(titulo);
  const archivo = formData.get("archivoImagen");
  const imagenDestacada = archivo instanceof File && archivo.size > 0
    ? await guardarImagenNoticia(archivo)
    : validarUrlImagen(texto(formData, "imagenDestacada"));
  if (!imagenDestacada) throw new Error("Debes subir una imagen o indicar su URL.");

  const publicacion = calcularPublicacion(formData, await tienePermiso("noticias.publicar"));
  const noticia = await db.noticia.create({
    data: {
      titulo,
      slug,
      bajada: texto(formData, "bajada"),
      categoria: texto(formData, "categoria"),
      autor: texto(formData, "autor"),
      imagenDestacada,
      creditoImagen: texto(formData, "creditoImagen") || null,
      cuerpo: texto(formData, "cuerpo"),
      etiquetas: texto(formData, "etiquetas"),
      ...publicacion,
      destacada: formData.get("destacada") === "on",
      ultimaHora: formData.get("ultimaHora") === "on",
    },
  });
  await db.cambioEditorial.create({ data: { usuarioId: usuario.id, entidad: "NOTICIA", entidadId: noticia.id, accion: "CREAR", motivo: `Noticia creada como ${publicacion.estado}.`, datosDespues: JSON.stringify({ titulo, slug, ...publicacion }) } });
  revalidarNoticias(slug);
}

export async function actualizarNoticia(formData: FormData) {
  const usuario = await requerirPermiso("noticias.editar");
  const noticiaId = texto(formData, "noticiaId");
  const anterior = await db.noticia.findUnique({ where: { id: noticiaId } });
  if (!anterior) throw new Error("No se encontró la noticia.");

  const titulo = texto(formData, "titulo");
  const slug = texto(formData, "slug") || slugify(titulo);
  const archivo = formData.get("archivoImagen");
  const urlNueva = texto(formData, "imagenDestacada");
  const imagenDestacada = archivo instanceof File && archivo.size > 0
    ? await guardarImagenNoticia(archivo)
    : urlNueva ? validarUrlImagen(urlNueva) : anterior.imagenDestacada;
  const publicacion = calcularPublicacion(formData, await tienePermiso("noticias.publicar"), anterior);

  const actualizada = await db.noticia.update({
    where: { id: noticiaId },
    data: {
      titulo,
      slug,
      bajada: texto(formData, "bajada"),
      categoria: texto(formData, "categoria"),
      autor: texto(formData, "autor"),
      imagenDestacada,
      creditoImagen: texto(formData, "creditoImagen") || null,
      cuerpo: texto(formData, "cuerpo"),
      etiquetas: texto(formData, "etiquetas"),
      ...publicacion,
      destacada: formData.get("destacada") === "on",
      ultimaHora: formData.get("ultimaHora") === "on",
    },
  });

  await db.cambioEditorial.create({ data: { usuarioId: usuario.id, entidad: "NOTICIA", entidadId: noticiaId, accion: "EDITAR", motivo: `Noticia actualizada como ${publicacion.estado}.`, datosAntes: JSON.stringify({ titulo: anterior.titulo, slug: anterior.slug, estado: anterior.estado }), datosDespues: JSON.stringify({ titulo: actualizada.titulo, slug: actualizada.slug, estado: actualizada.estado }) } });
  if (imagenDestacada !== anterior.imagenDestacada) await eliminarImagenLocalNoticia(anterior.imagenDestacada);
  revalidarNoticias(anterior.slug, slug);
}

export async function eliminarNoticia(formData: FormData) {
  const usuario = await requerirPermiso("noticias.eliminar");
  const noticiaId = texto(formData, "noticiaId");
  const noticia = await db.noticia.findUnique({ where: { id: noticiaId } });
  if (!noticia) return;
  await db.$transaction([
    db.noticia.delete({ where: { id: noticiaId } }),
    db.cambioEditorial.create({ data: { usuarioId: usuario.id, entidad: "NOTICIA", entidadId: noticiaId, accion: "ELIMINAR", motivo: "Noticia eliminada desde el panel.", datosAntes: JSON.stringify({ titulo: noticia.titulo, slug: noticia.slug, estado: noticia.estado }) } }),
  ]);
  await eliminarImagenLocalNoticia(noticia.imagenDestacada);
  revalidarNoticias(noticia.slug);
}

export async function crearPartido(formData: FormData) {
  await requerirPermiso("partidos.crear");
  await db.partido.create({
    data: {
      competicionId: texto(formData, "competicionId"),
      fechaNumero: Number(texto(formData, "fechaNumero")),
      dia: texto(formData, "dia"),
      hora: texto(formData, "hora"),
      estadio: texto(formData, "estadio"),
      localId: texto(formData, "localId"),
      visitanteId: texto(formData, "visitanteId"),
      estado: texto(formData, "estado") || "PROGRAMADO",
    },
  });

  revalidatePath("/admin/fixture");
  revalidatePath("/partidos");
}

export async function actualizarPartido(formData: FormData) {
  await requerirPermiso("partidos.ajustar");
  const partidoId = texto(formData, "partidoId");

  await db.partido.update({
    where: { id: partidoId },
    data: {
      golesLocal: numeroOpcional(formData, "golesLocal"),
      golesVisitante: numeroOpcional(formData, "golesVisitante"),
      estado: texto(formData, "estado"),
      figuraPartido: texto(formData, "figuraPartido"),
      observaciones: texto(formData, "observaciones"),
    },
  });

  revalidatePath("/admin/partidos");
  revalidatePath("/tabla");
  revalidatePath("/estadisticas");
}

export async function crearClub(formData: FormData) {
  await requerirPermiso("clubes.crear");
  const nombre = texto(formData, "nombre");
  const colores = [texto(formData, "colorPrimario"), texto(formData, "colorSecundario")].filter(Boolean);

  await db.club.create({
    data: {
      nombre,
      slug: texto(formData, "slug") || slugify(nombre),
      ciudad: texto(formData, "ciudad"),
      estadio: texto(formData, "estadio"),
      entrenador: texto(formData, "entrenador"),
      logoUrl: texto(formData, "logoUrl") || null,
      colores: JSON.stringify(colores.length ? colores : ["#061d38", "#d4af37"]),
      activo: formData.get("activo") === "on",
    },
  });

  revalidatePath("/admin/clubes");
  revalidatePath("/clubes");
}

export async function crearJugador(formData: FormData) {
  await requerirPermiso("jugadores.crear");
  const nombre = texto(formData, "nombre");

  await db.jugador.create({
    data: {
      nombre,
      slug: texto(formData, "slug") || slugify(nombre),
      clubId: texto(formData, "clubId"),
      posicion: texto(formData, "posicion"),
      nacionalidad: texto(formData, "nacionalidad"),
      fechaNacimiento: texto(formData, "fechaNacimiento") || null,
      numeroCamiseta: numeroOpcional(formData, "numeroCamiseta"),
      fotoUrl: texto(formData, "fotoUrl") || null,
      activo: formData.get("activo") === "on",
    },
  });

  revalidatePath("/admin/jugadores");
}

export async function crearTransferencia(formData: FormData) {
  await requerirPermiso("mercado.crear");
  await db.transferencia.create({
    data: {
      jugadorNombre: texto(formData, "jugadorNombre"),
      clubOrigenId: texto(formData, "clubOrigenId") || null,
      clubDestinoId: texto(formData, "clubDestinoId") || null,
      tipo: texto(formData, "tipo"),
      estado: texto(formData, "estado"),
      fecha: texto(formData, "fecha"),
      fuente: texto(formData, "fuente"),
    },
  });

  revalidatePath("/admin/mercado");
  revalidatePath("/mercado");
}

export async function actualizarPartidoImportado(formData: FormData) {
  const usuario = await requerirPermiso("partidos.ajustar");
  const partidoId = texto(formData, "partidoId");
  const motivo = texto(formData, "motivo");
  if (!partidoId || motivo.length < 5) throw new Error("El motivo de la corrección es obligatorio.");

  const partido = await db.partidoExterno.findUnique({
    where: { id: partidoId },
    include: { ajusteEditorial: true },
  });
  if (!partido) throw new Error("No se encontró el partido importado.");

  const fechaHoraLocal = texto(formData, "fechaHora");
  const seleccionEstadio = texto(formData, "estadioExternoId");
  const corregirFechaHora = formData.get("corregirFechaHora") === "on";
  const corregirEstadio = formData.get("corregirEstadio") === "on";
  const corregirEstado = formData.get("corregirEstado") === "on";
  const mantenerEstadio = seleccionEstadio === "MANTENER_ACTUAL";
  const estadioSeleccionado = !corregirEstadio || mantenerEstadio
    ? null
    : await buscarEstadioParaguayo(Number(seleccionEstadio));
  const corregirMarcador = formData.get("corregirMarcador") === "on";
  const datos = {
    fechaHora: corregirFechaHora && fechaHoraLocal ? new Date(`${fechaHoraLocal}:00-03:00`).toISOString() : null,
    estadioExternoId: corregirEstadio
      ? mantenerEstadio ? partido.ajusteEditorial?.estadioExternoId ?? partido.estadioExternoId : estadioSeleccionado?.estadioId ?? null
      : null,
    estadio: corregirEstadio
      ? mantenerEstadio ? partido.ajusteEditorial?.estadio ?? partido.estadio : estadioSeleccionado?.estadio ?? null
      : null,
    ciudad: corregirEstadio
      ? mantenerEstadio ? partido.ajusteEditorial?.ciudad ?? partido.ciudad : estadioSeleccionado?.ciudad ?? null
      : null,
    estado: corregirEstado ? texto(formData, "estado") || null : null,
    golesLocal: corregirMarcador ? numeroOpcional(formData, "golesLocal") : null,
    golesVisitante: corregirMarcador ? numeroOpcional(formData, "golesVisitante") : null,
    penalesLocal: corregirMarcador ? numeroOpcional(formData, "penalesLocal") : null,
    penalesVisitante: corregirMarcador ? numeroOpcional(formData, "penalesVisitante") : null,
    corregirMarcador,
    motivo,
  };

  await db.$transaction(async (tx) => {
    const ajuste = await tx.ajustePartidoExterno.upsert({
      where: { partidoId },
      create: { partidoId, ...datos },
      update: datos,
    });
    await tx.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "PARTIDO_EXTERNO",
        entidadId: partidoId,
        accion: partido.ajusteEditorial ? "ACTUALIZAR_AJUSTE" : "CREAR_AJUSTE",
        motivo,
        datosAntes: JSON.stringify(partido.ajusteEditorial),
        datosDespues: JSON.stringify(ajuste),
      },
    });
  });

  revalidatePath("/admin/partidos");
  revalidatePath("/partidos");
  revalidatePath("/libertadores");
  revalidatePath("/sudamericana");
  revalidatePath("/copa-paraguay");
}

export async function restablecerPartidoImportado(formData: FormData) {
  const usuario = await requerirPermiso("partidos.ajustar");
  const partidoId = texto(formData, "partidoId");
  const ajuste = await db.ajustePartidoExterno.findUnique({ where: { partidoId } });
  if (!ajuste) return;

  await db.$transaction([
    db.ajustePartidoExterno.delete({ where: { partidoId } }),
    db.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "PARTIDO_EXTERNO",
        entidadId: partidoId,
        accion: "RESTABLECER_API",
        motivo: "Se restableció el dato original de API-Football.",
        datosAntes: JSON.stringify(ajuste),
      },
    }),
  ]);
  revalidatePath("/admin/partidos");
  revalidatePath("/partidos");
  revalidatePath("/libertadores");
  revalidatePath("/sudamericana");
  revalidatePath("/copa-paraguay");
}

type SeleccionEquipoManual = {
  formacion: string;
  titulares: string[];
  suplentes: string[];
};

type AlineacionesManualesEntrada = {
  local: SeleccionEquipoManual;
  visitante: SeleccionEquipoManual;
};

function leerAlineacionesManuales(formData: FormData) {
  try {
    return JSON.parse(texto(formData, "alineaciones")) as AlineacionesManualesEntrada;
  } catch {
    throw new Error("La selección de jugadores no tiene un formato válido.");
  }
}

function validarSeleccionEquipo(seleccion: SeleccionEquipoManual, nombreEquipo: string) {
  const titulares = [...new Set(seleccion.titulares ?? [])];
  const suplentes = [...new Set(seleccion.suplentes ?? [])];
  if (titulares.length !== 11) {
    throw new Error(`${nombreEquipo} debe tener exactamente 11 titulares.`);
  }
  if (titulares.some((id) => suplentes.includes(id))) {
    throw new Error(`Un jugador de ${nombreEquipo} no puede ser titular y suplente al mismo tiempo.`);
  }
  if (!/^\d-\d-\d(?:-\d)?$/.test(seleccion.formacion)) {
    throw new Error(`La formación de ${nombreEquipo} no es válida.`);
  }
  return { ...seleccion, titulares, suplentes };
}

export async function guardarAlineacionesManuales(formData: FormData) {
  const usuario = await requerirPermiso("alineaciones.gestionar");
  const partidoId = texto(formData, "partidoId");
  const fuente = texto(formData, "fuenteAlineaciones");
  const referencia = texto(formData, "referenciaAlineaciones");
  if (!partidoId) throw new Error("Falta identificar el partido.");
  const fuentesPermitidas: Record<string, string> = {
    APF: "Asociación Paraguaya de Fútbol",
    CLUB_LOCAL: "Canal oficial del equipo local",
    CLUB_VISITANTE: "Canal oficial del equipo visitante",
    VERIFICACION_EDITORIAL: "Verificación editorial Ñandegol",
  };
  if (!fuentesPermitidas[fuente]) {
    throw new Error("Selecciona una fuente válida para las alineaciones.");
  }
  if (referencia) {
    const url = new URL(referencia);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("La referencia debe ser una URL web.");
  }

  const entrada = leerAlineacionesManuales(formData);
  const localEntrada = validarSeleccionEquipo(entrada.local, "El equipo local");
  const visitanteEntrada = validarSeleccionEquipo(entrada.visitante, "El equipo visitante");
  const partido = await db.partidoExterno.findUnique({
    where: { id: partidoId },
    include: { ajusteEditorial: true },
  });
  if (!partido) throw new Error("No se encontró el partido.");

  const equipos = await db.equipoExterno.findMany({
    where: { externoId: { in: [partido.localExternoId, partido.visitanteExternoId] } },
    include: {
      plantel: {
        where: { activo: true },
        include: { jugador: true },
        orderBy: [{ numero: "asc" }, { jugador: { nombre: "asc" } }],
      },
      entrenadores: {
        where: { activo: true },
        include: { entrenador: true },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
    },
  });

  function construirEquipo(equipoExternoId: number, seleccion: SeleccionEquipoManual) {
    const equipo = equipos.find((item) => item.externoId === equipoExternoId);
    if (!equipo) throw new Error("El equipo no está disponible en el catálogo local.");
    const porJugador = new Map(equipo.plantel.map((item) => [item.jugadorId, item]));
    const seleccionados = [...seleccion.titulares, ...seleccion.suplentes];
    if (seleccionados.some((id) => !porJugador.has(id))) {
      throw new Error(`La selección de ${equipo.nombre} contiene jugadores ajenos a su plantel.`);
    }
    const convertirJugador = (jugadorId: string) => {
      const registro = porJugador.get(jugadorId)!;
      return {
        player: {
          id: registro.jugador.externoId,
          name: registro.jugador.nombre,
          number: registro.numero,
          pos: registro.posicion,
        },
      };
    };
    const entrenador = equipo.entrenadores[0]?.entrenador;
    return {
      team: { id: equipo.externoId, name: equipo.nombre, logo: equipo.logoUrl },
      formation: seleccion.formacion,
      coach: entrenador
        ? { id: entrenador.externoId, name: entrenador.nombre, photo: entrenador.fotoUrl }
        : undefined,
      startXI: seleccion.titulares.map(convertirJugador),
      substitutes: seleccion.suplentes.map(convertirJugador),
    };
  }

  const alineaciones = [
    construirEquipo(partido.localExternoId, localEntrada),
    construirEquipo(partido.visitanteExternoId, visitanteEntrada),
  ];
  const datosAlineacion = {
    alineacionesManual: JSON.stringify(alineaciones),
    fuenteAlineaciones: fuentesPermitidas[fuente],
    referenciaAlineaciones: referencia || null,
    alineacionesConfirmadasEn: new Date(),
  };

  await db.$transaction(async (tx) => {
    const ajuste = await tx.ajustePartidoExterno.upsert({
      where: { partidoId },
      create: {
        partidoId,
        motivo: "Alineaciones confirmadas cargadas desde el panel editorial.",
        ...datosAlineacion,
      },
      update: datosAlineacion,
    });
    await tx.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "ALINEACION_PARTIDO",
        entidadId: partidoId,
        accion: partido.ajusteEditorial?.alineacionesManual ? "ACTUALIZAR" : "CREAR",
        motivo: `Alineaciones confirmadas. Fuente: ${fuentesPermitidas[fuente]}.`,
        datosAntes: partido.ajusteEditorial?.alineacionesManual ?? null,
        datosDespues: JSON.stringify(ajuste),
      },
    });
  });

  revalidatePath("/admin/partidos");
  revalidatePath(`/partidos/api-football-partido-${partido.externoId}`);
}

export async function eliminarAlineacionesManuales(formData: FormData) {
  const usuario = await requerirPermiso("alineaciones.gestionar");
  const partidoId = texto(formData, "partidoId");
  const partido = await db.partidoExterno.findUnique({
    where: { id: partidoId },
    include: { ajusteEditorial: true },
  });
  if (!partido?.ajusteEditorial?.alineacionesManual) return;

  await db.$transaction([
    db.ajustePartidoExterno.update({
      where: { partidoId },
      data: {
        alineacionesManual: null,
        fuenteAlineaciones: null,
        referenciaAlineaciones: null,
        alineacionesConfirmadasEn: null,
      },
    }),
    db.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "ALINEACION_PARTIDO",
        entidadId: partidoId,
        accion: "ELIMINAR_RESPALDO",
        motivo: "Se eliminó la alineación editorial y se dejó únicamente la fuente API.",
        datosAntes: partido.ajusteEditorial.alineacionesManual,
      },
    }),
  ]);
  revalidatePath("/admin/partidos");
  revalidatePath(`/partidos/api-football-partido-${partido.externoId}`);
}

export async function actualizarEquipoImportado(formData: FormData) {
  const usuario = await requerirPermiso("clubes.ajustar");
  const equipoId = texto(formData, "equipoId");
  const seleccionTecnico = texto(formData, "entrenadorExternoId");
  const motivo = texto(formData, "motivo");
  if (!equipoId || motivo.length < 5) throw new Error("El motivo de la corrección es obligatorio.");

  const equipo = await db.equipoExterno.findUnique({
    where: { id: equipoId },
    include: { ajusteEditorial: true },
  });
  if (!equipo) throw new Error("No se encontró el equipo.");

  const archivoEscudo = formData.get("archivoEscudo");
  const logoAnterior = equipo.ajusteEditorial?.logoUrl ?? null;
  const logoUrl = archivoEscudo instanceof File && archivoEscudo.size > 0
    ? await guardarImagenClub(archivoEscudo)
    : logoAnterior;
  const seleccionEstadio = texto(formData, "estadioExternoId");
  const mantenerEstadio = seleccionEstadio === "MANTENER_ACTUAL";
  const estadioSeleccionado = mantenerEstadio
    ? null
    : await buscarEstadioParaguayo(Number(seleccionEstadio));
  const datos = {
    entrenadorExternoId: seleccionTecnico && seleccionTecnico !== "SIN_ENTRENADOR" ? seleccionTecnico : null,
    sinEntrenador: seleccionTecnico === "SIN_ENTRENADOR",
    estadioExternoId: mantenerEstadio ? equipo.ajusteEditorial?.estadioExternoId ?? null : estadioSeleccionado?.estadioId ?? null,
    estadio: mantenerEstadio ? equipo.ajusteEditorial?.estadio ?? equipo.estadio : estadioSeleccionado?.estadio ?? null,
    ciudad: mantenerEstadio ? equipo.ajusteEditorial?.ciudad ?? equipo.ciudad : estadioSeleccionado?.ciudad ?? null,
    logoUrl,
    motivo,
  };

  await db.$transaction(async (tx) => {
    const ajuste = await tx.ajusteEquipoExterno.upsert({
      where: { equipoId },
      create: { equipoId, ...datos },
      update: datos,
    });
    await tx.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "EQUIPO_EXTERNO",
        entidadId: equipoId,
        accion: equipo.ajusteEditorial ? "ACTUALIZAR_AJUSTE" : "CREAR_AJUSTE",
        motivo,
        datosAntes: JSON.stringify(equipo.ajusteEditorial),
        datosDespues: JSON.stringify(ajuste),
      },
    });
  });
  if (logoAnterior && logoAnterior !== logoUrl) await eliminarImagenLocalClub(logoAnterior);
  revalidatePath("/admin/clubes");
  revalidatePath("/clubes");
  revalidatePath(`/clubes/${slugify(equipo.nombre)}`);
  revalidatePath("/");
  revalidatePath("/tabla");
  revalidatePath("/estadisticas");
}

export async function restablecerEquipoImportado(formData: FormData) {
  const usuario = await requerirPermiso("clubes.ajustar");
  const equipoId = texto(formData, "equipoId");
  const ajuste = await db.ajusteEquipoExterno.findUnique({ where: { equipoId } });
  if (!ajuste) return;

  await db.$transaction([
    db.ajusteEquipoExterno.delete({ where: { equipoId } }),
    db.cambioEditorial.create({
      data: {
        usuarioId: usuario.id,
        entidad: "EQUIPO_EXTERNO",
        entidadId: equipoId,
        accion: "RESTABLECER_API",
        motivo: "Se restableció el dato original de API-Football.",
        datosAntes: JSON.stringify(ajuste),
      },
    }),
  ]);
  if (ajuste.logoUrl) await eliminarImagenLocalClub(ajuste.logoUrl);
  revalidatePath("/admin/clubes");
  revalidatePath("/clubes");
  revalidatePath("/");
  revalidatePath("/tabla");
  revalidatePath("/estadisticas");
}
