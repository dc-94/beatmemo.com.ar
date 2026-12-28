// src/components/admin/EspacioDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Campo, { Casilla, ResumenErrores } from "./Campo";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import { upsertEspacio, deleteEspacio } from "@/actions/espacio";
import { espacioSchema } from "@/lib/validations/espacio";
import ConfirmDialog from "../ui/ConfirmDialog";
import Button from "../ui/Button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  fotoToEdit?: any;
  /** Valores para una foto NUEVA. Pasá un objeto ESTABLE: está en las deps del reset. */
  inicial?: { mostrar_home?: boolean };
}

// Nombres para el aviso de "Revisá: …".
const ETIQUETAS = {
  imagen_url: "Foto",
  titulo: "Título",
  epigrafe: "Epígrafe",
  orden: "Posición",
};

export default function EspacioDrawer({ isOpen, onClose, fotoToEdit, inicial }: Props) {
  const isEditing = !!fotoToEdit;
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // La foto elegida queda local (blob:) y se sube a Cloudinary recién al guardar.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/espacio");
  const cerrar = useCallback(() => { liberar(); onClose(); }, [liberar, onClose]);

  const drawerRef = useDrawerA11y(isOpen, cerrar);
  const { register, handleSubmit, setValue, watch, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(espacioSchema),
    defaultValues: {
      imagen_url: fotoToEdit?.imagen_url ?? "",
      titulo: fotoToEdit?.titulo ?? "",
      epigrafe: fotoToEdit?.epigrafe ?? "",
      orden: fotoToEdit?.orden ?? 0,
      visible: fotoToEdit?.visible ?? true,
      mostrar_home: fotoToEdit?.mostrar_home ?? inicial?.mostrar_home ?? false,
      es_museo: fotoToEdit?.es_museo ?? false,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      imagen_url: fotoToEdit?.imagen_url ?? "",
      titulo: fotoToEdit?.titulo ?? "",
      epigrafe: fotoToEdit?.epigrafe ?? "",
      orden: fotoToEdit?.orden ?? 0,
      visible: fotoToEdit?.visible ?? true,
      mostrar_home: fotoToEdit?.mostrar_home ?? inicial?.mostrar_home ?? false,
      es_museo: fotoToEdit?.es_museo ?? false,
    });
  }, [fotoToEdit, isOpen, reset, inicial]);

  const imagenUrl = watch("imagen_url") ?? "";

  if (!isOpen) return null;

  const onSubmit = async (data: any) => {
    try {
      try {
        data.imagen_url = await subirSiEsLocal(data.imagen_url);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Falló la subida de la imagen.");
        return;
      }

      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined) fd.append(k, v === null ? "" : String(v)); });
      if (isEditing) fd.append("id", fotoToEdit.id);

      const res = await upsertEspacio(fd);
      if (res.success) { toast.success(isEditing ? "Foto actualizada" : "Foto agregada"); cerrar(); }
      else {
        if (res.fieldErrors) {
          Object.entries(res.fieldErrors).forEach(([campo, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs;
            if (msg) setError(campo as any, { type: "server", message: msg });
          });
        }
        toast.error(res.error || "Revisá los campos marcados");
      }
    } catch (e) { console.error("[EspacioDrawer]", e); toast.error("Error de conexión."); }
  };

  const handleDelete = () => {
    if (!fotoToEdit?.id) return;
    setConfirmOpen(true);
  };
  const confirmDelete = async () => {
    if (!fotoToEdit?.id) return;
    setIsDeleting(true);
    try {
      const res = await deleteEspacio(fotoToEdit.id);
      if (res.success) { toast.success("Foto eliminada"); setConfirmOpen(false); cerrar(); }
      else { toast.error(res.error || "No se pudo eliminar"); }
    } catch (e) {
      console.error("[EspacioDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally { setIsDeleting(false); }
  };
  
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl" ref={drawerRef}>
        <div className="p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">{isEditing ? "Editar foto" : "Nueva foto"}</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <form id="espacio-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <ImagenCampo
              etiqueta="Foto"
              valor={imagenUrl}
              accion="guardar"
              error={errors.imagen_url?.message as string | undefined}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("imagen_url", url, { shouldValidate: true, shouldDirty: true });
              }}
            />
            <Campo etiqueta="Título" opcional error={errors.titulo?.message}>
              {(p) => <input {...p} {...register("titulo")} maxLength={80} placeholder="La barra" />}
            </Campo>
            <Campo etiqueta="Epígrafe" opcional ayuda="La frase que acompaña a la foto." error={errors.epigrafe?.message}>
              {(p) => <input {...p} {...register("epigrafe")} maxLength={200} placeholder="Donde nacen los tragos de autor" />}
            </Campo>
            <Campo etiqueta="Posición en la galería" opcional ayuda="Se muestran de menor a mayor: la 0 va primero." error={errors.orden?.message}>
              {(p) => <input {...p} type="number" inputMode="numeric" min="0" {...register("orden")} />}
            </Campo>
            <fieldset className="rounded border border-neutral-800 bg-neutral-950 px-4 py-3">
              <legend className="px-1 text-sm text-neutral-300">Dónde se ve</legend>
              <Casilla etiqueta="Visible en el sitio" {...register("visible")} />
              <Casilla etiqueta="Mostrar en el inicio" ayuda="En la sección del museo." {...register("mostrar_home")} />
              <Casilla etiqueta="Es una foto del museo" ayuda="Si no la marcás, cuenta como foto del bar." {...register("es_museo")} />
            </fieldset>
          </form>
        </div>
        <div className="shrink-0 border-t border-neutral-800 p-4 md:p-6">
          <ResumenErrores errores={errors} etiquetas={ETIQUETAS} />
          <div className="flex flex-wrap gap-3">
          {isEditing && (
            <Button variant="danger" onClick={handleDelete} disabled={isDeleting || isSubmitting} className="w-full md:w-auto">
              {isDeleting ? "Borrando…" : "Eliminar"}
            </Button>
          )}
          <Button variant="ghost" onClick={cerrar} disabled={isSubmitting || isDeleting}>Cancelar</Button>
          <Button type="submit" form="espacio-form" disabled={isSubmitting || isDeleting} className="flex-1">
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
          </div>
        </div>
      </div>
    <ConfirmDialog
      open={confirmOpen} danger loading={isDeleting}
      title="¿Eliminar esta foto?"
      message="La foto deja de mostrarse en la galería del espacio."
      confirmLabel="Eliminar"
      onConfirm={confirmDelete}
      onCancel={() => setConfirmOpen(false)}
    />
    </>
  );
}