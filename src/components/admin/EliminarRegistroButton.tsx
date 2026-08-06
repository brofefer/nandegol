"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Boton de borrado con confirmacion del navegador.
 *
 * La confirmacion es la ultima defensa antes de una operacion que no se
 * deshace. El control real de permisos vive en la Server Action.
 */
export function EliminarRegistroButton({
  accion,
  campoId,
  valorId,
  descripcion,
}: {
  accion: (formData: FormData) => Promise<void>;
  campoId: string;
  valorId: string;
  descripcion: string;
}) {
  return (
    <form
      action={accion}
      onSubmit={(evento) => {
        if (!window.confirm(`¿Eliminar definitivamente ${descripcion}? Esta acción no se puede deshacer.`)) {
          evento.preventDefault();
        }
      }}
    >
      <input type="hidden" name={campoId} value={valorId} />
      <Button type="submit" variant="outline" size="sm" className="text-red-700 hover:bg-red-50">
        <Trash2 className="h-4 w-4" />Eliminar
      </Button>
    </form>
  );
}
