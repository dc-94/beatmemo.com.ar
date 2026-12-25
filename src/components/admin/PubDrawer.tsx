// src/components/admin/PubDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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

// Los 5 atributos dietéticos/marketing + los 2 de visibilidad se renderizan como checkboxes.
const ATRIBUTOS = [
  { key: "es_vegetariano", label: "Vegetariano" },
  { key: "es_vegano", label: "Vegano" },
  { key: "es_sin_tacc", label: "Sin TACC" },
  { key: "es_nuevo", label: "Nuevo" },
  { key: "es_recomendado", label: "Recomendado" },
];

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
        toast.success(isEditing ? "Item actualizado" : "Item creado");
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
      if (res.success) { toast.success("Item eliminado"); setConfirmOpen(false); cerrar(); }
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
            {isEditing ? "Editar item" : "Nuevo item"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <form id="pub-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* 1 · DÓNDE VA — Sección/faceta primero: define el resto */}
            <div>
              <label className="block text-sm text-neutral-400 mb-1">
                Sección <span className="text-neutral-600">(dónde se muestra en la página)</span>
              </label>
              <select {...register("faceta")} className="w-full bg-neutral-950 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none">
                <option value="">No mostrar</option>
                {FACETAS.map((f) => <option key={f} value={f}>{FACETA_LABEL[f]}</option>)}
              </select>
            </div>

            {/* 2 · IDENTIDAD */}
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Nombre *</label>
              <input {...register("nombre")} placeholder="Ej: Spritz Clásico"
                className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none" />
              {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Categoría *</label>
              <select {...register("categoria")}
                className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none">
                <option value="">Seleccioná…</option>
                {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.categoria && <p className="text-red-500 text-xs mt-1">{errors.categoria.message as string}</p>}
            </div>

            {/* 3 · CONTENIDO */}
            {facetaActual === "barra_autor" && (
              <div>
                <label className="block text-sm text-neutral-400 mb-1">
                  Ingredientes <span className="text-neutral-600">(separados por coma, se muestran como lista)</span>
                </label>
                <input {...register("ingredientes")}
                  placeholder="Ron Bacardí, Limón, Almíbar de almendras, Albahaca"
                  className="w-full bg-neutral-950 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none" />
              </div>
            )}

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Descripción</label>
              <textarea {...register("descripcion")} rows={3} placeholder="Detalles del plato o trago…"
                className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none" />
            </div>

            {/* 4 · IMAGEN */}
            <ImagenCampo
              etiqueta="Imagen *"
              valor={urlImagen}
              accion="guardar"
              error={errors.url_imagen?.message as string | undefined}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("url_imagen", url, { shouldValidate: true, shouldDirty: true });
              }}
            />

            {/* 5 · ATRIBUTOS */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-3">
              <span className="block text-sm text-neutral-400">Atributos</span>
              <div className="grid grid-cols-2 gap-3">
                {ATRIBUTOS.map((a) => (
                  <label key={a.key} className="flex items-center gap-2 cursor-pointer text-white text-sm">
                    <input type="checkbox" {...register(a.key as any)} className="w-4 h-4 accent-brand-red" />
                    {a.label}
                  </label>
                ))}
              </div>
            </div>

            {/* 6 · VISIBILIDAD */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-3">
              <span className="block text-sm text-neutral-400">Visibilidad</span>
              <label className="flex items-center gap-2 cursor-pointer text-white text-sm">
                <input type="checkbox" {...register("destacado_home")} className="w-4 h-4 accent-brand-red" />
                Mostrar en el home
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white text-sm">
                <input type="checkbox" {...register("hero_destacado")} className="w-4 h-4 accent-amber-500" />
                Destacar como pieza principal (home)
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white text-sm">
                <input type="checkbox" {...register("disponible")} className="w-4 h-4 accent-brand-red" />
                Disponible (visible en el menú)
              </label>
            </div>

            {/* 7 · ORDEN — lo menos frecuente, al final */}
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Orden</label>
              <input type="number" {...register("orden")} placeholder="0"
                className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none" />
            </div>
          </form>
        </div>
        <div className="shrink-0 p-4 md:p-6 border-t border-neutral-800">
          {Object.keys(errors).length > 0 && (
            <p className="text-amber-500 text-xs mb-3 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Faltan campos por completar ({Object.keys(errors).length})
            </p>
          )}
          <div className="flex flex-col md:flex-row gap-3">
            {isEditing && (
              <Button variant="danger" onClick={handleDelete} disabled={isDeleting || isSubmitting} className="w-full md:w-auto">
                {isDeleting ? "Borrando…" : "Eliminar"}
              </Button>
            )}
            <Button variant="ghost" onClick={cerrar} disabled={isSubmitting || isDeleting}>Cancelar</Button>
            <Button type="submit" form="pub-form" disabled={isSubmitting || isDeleting} className="flex-1">
              {isSubmitting ? "Guardando…" : (isEditing ? "Actualizar" : "Guardar")}
            </Button>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen} danger loading={isDeleting}
        title="¿Eliminar este item?"
        message="Se oculta de la carta. Queda guardado y podés recuperarlo."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}