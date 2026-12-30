// src/components/admin/PubDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Campo, { Casilla, ResumenErrores } from "./Campo";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import { upsertPubItem, deletePubItem } from "@/actions/pub";
import { pubItemSchema, FACETAS, FACETA_LABEL, type Faceta } from "@/lib/validations/pub";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";

interface Props {
  categorias: string[];
  isOpen: boolean;
  onClose: () => void;
  itemToEdit?: any;
  /**
   * Valores para un ítem NUEVO (ej. desde "La cocina" en Contenido: ya va a esa sección).
   * Pasá un objeto ESTABLE (constante o useMemo): está en las deps del reset.
   */
  inicial?: { faceta?: Faceta; destacado_home?: boolean };
}

const ATRIBUTOS = [
  { key: "es_vegetariano", label: "Vegetariano" },
  { key: "es_vegano", label: "Vegano" },
  { key: "es_sin_tacc", label: "Libre de gluten" },
  { key: "es_nuevo", label: "Nuevo" },
  { key: "es_recomendado", label: "Recomendado" },
];

// Nombres para el aviso de "Revisá: …".
const ETIQUETAS = {
  faceta: "Sección",
  nombre: "Nombre",
  categoria: "Categoría",
  ingredientes: "Ingredientes",
  descripcion: "Descripción",
  url_imagen: "Foto",
  orden: "Posición",
};

export default function PubDrawer({ categorias, isOpen, onClose, itemToEdit, inicial }: Props) {
  const isEditing = !!itemToEdit;
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { register, handleSubmit, setValue, reset, watch, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(pubItemSchema),
    defaultValues: { disponible: true, categoria: "" },
  });
  
  const facetaActual = watch("faceta");
  const urlImagen = watch("url_imagen") ?? "";

  // La foto elegida queda local (blob:) y se sube a Cloudinary recién al guardar.
  // Cerrar sin guardar libera la memoria y no deja huérfanas en Cloudinary.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/pub");
  const cerrar = useCallback(() => { liberar(); onClose(); }, [liberar, onClose]);

  const drawerRef = useDrawerA11y(isOpen, cerrar);
  useEffect(() => {
    if (itemToEdit) {
      reset({
        ...itemToEdit,
        categoria: itemToEdit.categoria || "",
        faceta: itemToEdit.faceta || "",
        ingredientes: Array.isArray(itemToEdit.ingredientes) ? itemToEdit.ingredientes.join(", ") : "",
      });
    } else {
      reset({
        nombre: "", categoria: "", descripcion: "", url_imagen: "",
        es_vegetariano: false, es_vegano: false, es_sin_tacc: false,
        es_nuevo: false, es_recomendado: false,
        destacado_home: false, hero_destacado: false, disponible: true, orden: 0,
        faceta: "", ingredientes: "",
        ...inicial,
      });
    }
  }, [itemToEdit, isOpen, reset, inicial]);

  if (!isOpen) return null;

  const onSubmit = async (data: any) => {
    try {
      // Sin cache-buster "?t=": cada subida a Cloudinary tiene URL propia (nunca se pisa).
      try {
        data.url_imagen = await subirSiEsLocal(data.url_imagen);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Falló la subida de la imagen.");
        return;
      }

      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined) return;
        formData.append(key, value === null ? "" : String(value));
      });

      const res = await upsertPubItem(formData, isEditing ? itemToEdit.id : undefined);
      if (res.success) {
        toast.success(isEditing ? "Cambios guardados" : "Agregado a la lista");
        cerrar();
      } else {
       if (res.fieldErrors) {
          Object.entries(res.fieldErrors).forEach(([campo, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs;
            if (msg) setError(campo as any, { type: "server", message: msg });
          });
        }
        toast.error(res.error || "Revisá los campos marcados");
      }
    } catch (e) {
      console.error("[PubDrawer] upsert falló:", e);
      toast.error("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
    }
  };

  const handleDelete = () => {
    if (!itemToEdit?.id) return;
    setConfirmOpen(true);
  };
  const confirmDelete = async () => {
    if (!itemToEdit?.id) return;
    setIsDeleting(true);
    try {
      const res = await deletePubItem(itemToEdit.id);
      if (res.success) { toast.success("Eliminado"); setConfirmOpen(false); cerrar(); }
      else { toast.error(res.error || "No se pudo eliminar"); }
    } catch (e) {
      console.error("[PubDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally { setIsDeleting(false); }
  };
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div ref={drawerRef} className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl">
        <div className="p-4 md:p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">
            {isEditing ? "Editar plato o trago" : "Nuevo plato o trago"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <form id="pub-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* La sección va primero: define qué campos siguen */}
            <Campo etiqueta="Sección de la página Pub" ayuda="Dónde aparece en /pub." error={errors.faceta?.message}>
              {(p) => (
                <select {...p} {...register("faceta")}>
                  <option value="">En ninguna</option>
                  {FACETAS.map((f) => <option key={f} value={f}>{FACETA_LABEL[f]}</option>)}
                </select>
              )}
            </Campo>

            <Campo etiqueta="Nombre" error={errors.nombre?.message}>
              {(p) => <input {...p} {...register("nombre")} placeholder="Spritz clásico" />}
            </Campo>

            <Campo etiqueta="Categoría" error={errors.categoria?.message}>
              {(p) => (
                <select {...p} {...register("categoria")}>
                  <option value="">Elegí una</option>
                  {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              )}
            </Campo>

            {facetaActual === "barra_autor" && (
              <Campo etiqueta="Ingredientes" opcional ayuda="Separalos con comas: se muestran como lista." error={errors.ingredientes?.message}>
                {(p) => <input {...p} {...register("ingredientes")} placeholder="Ron, limón, almíbar de almendras, albahaca" />}
              </Campo>
            )}

            <Campo etiqueta="Descripción" opcional error={errors.descripcion?.message}>
              {(p) => <textarea {...p} {...register("descripcion")} rows={3} placeholder="Qué lleva y cómo se sirve" />}
            </Campo>

            <ImagenCampo
              etiqueta="Foto"
              valor={urlImagen}
              accion="guardar"
              error={errors.url_imagen?.message as string | undefined}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("url_imagen", url, { shouldValidate: true, shouldDirty: true });
              }}
            />

            <fieldset className="rounded border border-neutral-800 bg-neutral-950 px-4 py-3">
              <legend className="px-1 text-sm text-neutral-300">Etiquetas</legend>
              <div className="grid grid-cols-2 gap-x-3">
                {ATRIBUTOS.map((a) => <Casilla key={a.key} etiqueta={a.label} {...register(a.key as any)} />)}
              </div>
              <p className="mt-1 text-xs text-neutral-400">Marcá «Libre de gluten» solo si el plato está incluido en la certificación.</p>
            </fieldset>

            <fieldset className="rounded border border-neutral-800 bg-neutral-950 px-4 py-3">
              <legend className="px-1 text-sm text-neutral-300">Dónde se ve</legend>
              <Casilla etiqueta="Disponible" ayuda="Si lo desmarcás, desaparece de todo el sitio." {...register("disponible")} />
              <Casilla etiqueta="Mostrar en el inicio" {...register("destacado_home")} />
              <Casilla etiqueta="Foto grande del inicio" ayuda="Lo pone primero entre los destacados. Conviene marcar uno solo." {...register("hero_destacado")} />
            </fieldset>

            <Campo etiqueta="Posición en la lista" opcional ayuda="Se muestran de menor a mayor: el 0 va primero." error={errors.orden?.message}>
              {(p) => <input {...p} type="number" inputMode="numeric" {...register("orden")} />}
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
            <Button type="submit" form="pub-form" disabled={isSubmitting || isDeleting} className="flex-1">
              {isSubmitting ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen} danger loading={isDeleting}
        title="¿Eliminar este plato o trago?"
        message="Deja de verse en el sitio. Queda archivado."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}