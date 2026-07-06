import { crearNoticia } from "@/app/admin/actions";
import { categoriasNoticia } from "@/lib/admin-data/opciones";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function NewsEditor() {
  return (
    <Card>
      <CardHeader><CardTitle>Formulario de noticia</CardTitle></CardHeader>
      <form action={crearNoticia}>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Título"><Input name="titulo" required placeholder="Título principal" /></Field>
          <Field label="Slug"><Input name="slug" placeholder="se-genera-si-se-deja-vacio" /></Field>
          <Field label="Categoría">
            <select name="categoria" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {categoriasNoticia.map((categoria) => <option key={categoria} value={categoria}>{categoria}</option>)}
            </select>
          </Field>
          <Field label="Autor"><Input name="autor" required defaultValue="Redacción Ñandegol" /></Field>
          <Field label="Imagen destacada"><Input name="imagenDestacada" required placeholder="https://..." /></Field>
          <Field label="Etiquetas"><Input name="etiquetas" placeholder="Olimpia,Clásico,Copa de Primera" /></Field>
          <Field label="Estado">
            <select name="estado" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              <option value="BORRADOR">Borrador</option>
              <option value="PUBLICADO">Publicado</option>
            </select>
          </Field>
          <Field label="Bajada"><Textarea name="bajada" required placeholder="Resumen informativo" /></Field>
          <div className="md:col-span-2"><Field label="Cuerpo de noticia"><Textarea name="cuerpo" required placeholder="Contenido con subtítulos, citas y párrafos" /></Field></div>
          <label className="flex items-center gap-2 text-sm font-bold"><input name="destacada" type="checkbox" /> Destacada</label>
          <label className="flex items-center gap-2 text-sm font-bold"><input name="ultimaHora" type="checkbox" /> Última hora</label>
          <div className="md:col-span-2 flex flex-wrap gap-2">
            <Button type="submit">Guardar noticia</Button>
          </div>
        </CardContent>
      </form>
    </Card>
  );
}

