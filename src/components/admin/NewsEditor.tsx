import type { Noticia } from "@prisma/client";
import { actualizarNoticia, crearNoticia } from "@/app/admin/actions";
import { categoriasNoticia } from "@/lib/admin-data/opciones";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { valorFechaHoraLocalParaguay } from "@/lib/fecha-hora";

export function NewsEditor({ noticia, integrado = false }: { noticia?: Noticia; integrado?: boolean }) {
  const contenido = (
    <form action={noticia ? actualizarNoticia : crearNoticia}>
      {noticia && <input type="hidden" name="noticiaId" value={noticia.id} />}
      <CardContent className="grid gap-4 md:grid-cols-2">
        <Field label="Título"><Input name="titulo" required defaultValue={noticia?.titulo} placeholder="Título principal" /></Field>
        <Field label="Slug"><Input name="slug" defaultValue={noticia?.slug} placeholder="se-genera-si-se-deja-vacio" /></Field>
        <Field label="Categoría">
          <select name="categoria" defaultValue={noticia?.categoria} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
            {categoriasNoticia.map((categoria) => <option key={categoria} value={categoria}>{categoria}</option>)}
          </select>
        </Field>
        <Field label="Autor"><Input name="autor" required defaultValue={noticia?.autor ?? "Redacción Ñandegol"} /></Field>
        <Field label={noticia ? "Reemplazar imagen" : "Subir imagen"}><Input name="archivoImagen" type="file" accept="image/jpeg,image/png,image/webp,image/avif" /></Field>
        <Field label={noticia ? "O reemplazar con una URL" : "O usar URL de imagen"}><Input name="imagenDestacada" type="url" placeholder={noticia ? "Vacío para conservar la imagen actual" : "https://..."} /></Field>
        {noticia && <p className="self-end truncate pb-2 text-xs text-slate-500">Imagen actual: {noticia.imagenDestacada}</p>}
        <Field label="Crédito de imagen"><Input name="creditoImagen" defaultValue={noticia?.creditoImagen ?? ""} maxLength={255} placeholder="Ej.: APF / Juan Pérez" /></Field>
        <Field label="Etiquetas"><Input name="etiquetas" defaultValue={noticia?.etiquetas} placeholder="Olimpia, Clásico, Copa de Primera" /></Field>
        <Field label="Estado editorial">
          <select name="estado" defaultValue={noticia?.estado ?? "BORRADOR"} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
            <option value="BORRADOR">Borrador</option>
            <option value="PUBLICADO">Publicar ahora</option>
            <option value="PROGRAMADO">Programar publicación</option>
          </select>
        </Field>
        <Field label="Fecha y hora programada"><Input name="publicarEn" type="datetime-local" defaultValue={noticia?.estado === "PROGRAMADO" ? valorFechaHoraLocalParaguay(noticia.publicarEn) : ""} /></Field>
        <Field label="Bajada"><Textarea name="bajada" required defaultValue={noticia?.bajada} placeholder="Resumen informativo" /></Field>
        <div className="md:col-span-2"><Field label="Cuerpo de noticia"><Textarea name="cuerpo" required defaultValue={noticia?.cuerpo} className="min-h-56" placeholder="Contenido con subtítulos, citas y párrafos" /></Field></div>
        <label className="flex items-center gap-2 text-sm font-bold"><input name="destacada" type="checkbox" defaultChecked={noticia?.destacada} /> Destacada</label>
        <label className="flex items-center gap-2 text-sm font-bold"><input name="ultimaHora" type="checkbox" defaultChecked={noticia?.ultimaHora} /> Última hora</label>
        <div className="md:col-span-2 flex flex-wrap gap-2">
          <Button type="submit">{noticia ? "Guardar cambios" : "Guardar noticia"}</Button>
        </div>
      </CardContent>
    </form>
  );

  if (integrado) return <div className="border-t border-slate-200 pt-5">{contenido}</div>;
  return <Card><CardHeader><CardTitle>Nueva noticia</CardTitle></CardHeader>{contenido}</Card>;
}
