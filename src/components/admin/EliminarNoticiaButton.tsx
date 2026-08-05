"use client";

import { Trash2 } from "lucide-react";
import { eliminarNoticia } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function EliminarNoticiaButton({ noticiaId, titulo }: { noticiaId: string; titulo: string }) {
  return (
    <form action={eliminarNoticia} onSubmit={(evento) => { if (!window.confirm(`¿Eliminar definitivamente “${titulo}”?`)) evento.preventDefault(); }}>
      <input type="hidden" name="noticiaId" value={noticiaId} />
      <Button type="submit" variant="outline" size="sm" className="text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" />Eliminar</Button>
    </form>
  );
}
