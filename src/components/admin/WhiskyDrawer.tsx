// src/components/admin/WhiskyDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Campo, { Casilla, ResumenErrores } from "./Campo";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import { upsertWhisky, deleteWhisky } from "@/actions/whiskies";
import { whiskySchema, COLECCIONES, COLECCION_LABEL } from "@/lib/validations/whiskies";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  whiskyToEdit?: any;
}

// Nombres para el aviso de "Revisá: …".
const ETIQUETAS = {
  marca: "Marca",
  expresion: "Etiqueta o añada",
  coleccion: "Colección",
  logo_url: "Logo",
  orden: "Posición",
};

export default function WhiskyDrawer({ isOpen, onClose, whiskyToEdit }: Props) {
  const isEditing = !!whiskyToEdit;
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // El logo elegido queda local (blob:) y se sube a Cloudinary recién al guardar.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/whisky");
  const cerrar = useCallback(() => { liberar(); onClose(); }, [liberar, onClose]);

  const drawerRef = useDrawerA11y(isOpen, cerrar);
  const { register, handleSubmit, setValue, watch, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(whiskySchema),
    // Solo constantes. El dato real entra por reset en el useEffect. Igual que
    // EventDrawer: defaultValues con el dato metía los null de la DB antes de tiempo.
    defaultValues: { coleccion: "blended", tiene_hh: false, disponible: true, orden: 0 },
  });

  const logoUrl = watch("logo_url") ?? "";

  // Resetea el form según el whisky a editar. El caso "nuevo" (sin whisky)
  // limpia a valores vacíos, para que no queden datos del anterior.
  // isOpen en deps: sin él, abrir "Nuevo" dos veces seguidas no limpiaba.
  useEffect(() => {
    if (!isOpen) return;
    if (whiskyToEdit) {
      reset({
        marca: whiskyToEdit.marca ?? "",
        expresion: whiskyToEdit.expresion ?? "",
        coleccion: whiskyToEdit.coleccion ?? "blended",
        logo_url: whiskyToEdit.logo_url ?? "",
        tiene_hh: whiskyToEdit.tiene_hh ?? false,
        disponible: whiskyToEdit.disponible ?? true,
        orden: whiskyToEdit.orden ?? 0,
      });
    } else {
      reset({
        marca: "", expresion: "", coleccion: "blended",
        logo_url: "", tiene_hh: false, disponible: true, orden: 0,
      });
    }
  }, [whiskyToEdit, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data: any) => {
    try {
      try {
        data.logo_url = await subirSiEsLocal(data.logo_url ?? "");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Falló la subida del logo.");
        return;
      }

      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined) return;
        formData.append(key, value === null ? "" : String(value));
      });
      if (isEditing) formData.append("id", whiskyToEdit.id);

      const res = await upsertWhisky(formData);
      if (res.success) {
        toast.success(isEditing ? "Whisky actualizado" : "Whisky creado");
        cerrar();
      } else {
        if (res.fieldErrors) {
          Object.entries(res.fieldErrors).forEach(([campo, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs;
            if (msg) setError(campo as any, { type: "server", message: msg });
          });
        }
        // El error general (no de campo) sigue yendo al toast.
        toast.error(res.error || "Revisá los campos marcados");
      }
    } catch (e) {
      console.error("[WhiskyDrawer] upsert falló:", e);
      toast.error("No se pudo guardar. Revisá tu conexión.");
    }
  };

  const handleDelete = () => {
    if (!whiskyToEdit?.id) return;
    setConfirmOpen(true);
  };
  const confirmDelete = async () => {
    if (!whiskyToEdit?.id) return;
    setIsDeleting(true);
    try {
      const res = await deleteWhisky(whiskyToEdit.id);
      if (res.success) { toast.success("Whisky eliminado"); setConfirmOpen(false); cerrar(); }
      else { toast.error(res.error || "No se pudo eliminar"); }
    } catch (e) {
      console.error("[WhiskyDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally { setIsDeleting(false); }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div ref={drawerRef} className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl">
        <div className="p-4 md:p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">{isEditing ? "Editar whisky" : "Nuevo whisky"}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <form id="whisky-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Campo etiqueta="Marca" error={errors.marca?.message}>
              {(p) => <input {...p} {...register("marca")} placeholder="Johnnie Walker" />}
            </Campo>

            <Campo etiqueta="Etiqueta o añada" opcional ayuda="La que tienen en stock." error={errors.expresion?.message}>
              {(p) => <input {...p} {...register("expresion")} placeholder="Blue Label, 18 años" />}
            </Campo>

            <Campo etiqueta="Colección" error={errors.coleccion?.message}>
              {(p) => (
                <select {...p} {...register("coleccion")}>
                  {COLECCIONES.map((c) => <option key={c} value={c}>{COLECCION_LABEL[c]}</option>)}
                </select>
              )}
            </Campo>

            <ImagenCampo
              etiqueta="Logo de la marca (opcional). PNG transparente: se ve sobre fondo oscuro"
              valor={logoUrl}
              ajuste="contain"
              accion="guardar"
              error={errors.logo_url?.message as string | undefined}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("logo_url", url, { shouldValidate: true, shouldDirty: true });
              }}
              onQuitar={() => setValue("logo_url", "", { shouldValidate: true, shouldDirty: true })}
            />


            <div className="rounded border border-neutral-800 bg-neutral-950 px-4 py-2">
              <Casilla etiqueta="Disponible" ayuda="Si lo desmarcás, deja de verse en el sitio." {...register("disponible")} />
              <Casilla etiqueta="Entra en el happy hour" ayuda="Le agrega el sello en el carrusel." {...register("tiene_hh")} />
            </div>

            <Campo etiqueta="Posición en el carrusel" opcional ayuda="Se muestran de menor a mayor: el 0 va primero." error={errors.orden?.message}>
              {(p) => <input {...p} type="number" inputMode="numeric" min="0" {...register("orden")} />}
            </Campo>
          </form>
        </div>
        <div className="shrink-0 p-4 md:p-6 border-t border-neutral-800">
          <ResumenErrores errores={errors} etiquetas={ETIQUETAS} />
          <div className="flex flex-col md:flex-row gap-3">
            {isEditing && (
              <Button variant="danger" onClick={handleDelete} disabled={isDeleting || isSubmitting} className="w-full md:w-auto">
                {isDeleting ? "Borrando…" : "Eliminar"}
              </Button>
            )}
            <Button variant="ghost" onClick={cerrar} disabled={isSubmitting || isDeleting}>Cancelar</Button>
            <Button type="submit" form="whisky-form" disabled={isSubmitting || isDeleting} className="flex-1">
              {isSubmitting ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </div>
      <ConfirmDialog
        open={confirmOpen} danger loading={isDeleting}
        title="¿Eliminar este whisky?"
        message="Se oculta de la carta de whiskies. Queda archivado."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
      </div>
    </>
  );
}