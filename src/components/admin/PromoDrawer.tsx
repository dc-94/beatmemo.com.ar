// src/components/admin/PromoDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Campo, { Casilla, ResumenErrores } from "./Campo";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import { upsertPromocion, deletePromocion } from "@/actions/promociones";
import { promocionSchema } from "@/lib/validations/promociones";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  promoToEdit?: any;
}

const DIAS = [
  { n: 1, label: "Lun" }, { n: 2, label: "Mar" }, { n: 3, label: "Mié" },
  { n: 4, label: "Jue" }, { n: 5, label: "Vie" }, { n: 6, label: "Sáb" }, { n: 7, label: "Dom" },
];

// Nombres para el aviso de "Revisá: …".
const ETIQUETAS = {
  tipo: "Tipo de promoción",
  titulo: "Título",
  entidad: "Banco o billetera",
  descripcion: "Descripción",
  logo_url: "Logo",
  imagen_url: "Imagen",
  dias_semana: "Días",
  fecha_desde: "Desde",
  fecha_hasta: "Hasta",
  prioridad: "Prioridad",
};

export default function PromoDrawer({ isOpen, onClose, promoToEdit }: Props) {
  const isEditing = !!promoToEdit;
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [dias, setDias] = useState<number[]>([]);

  const { register, handleSubmit, setValue, watch, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(promocionSchema),
    defaultValues: { tipo: "local", activo: true, prioridad: 0 },
  });

  const tipo = watch("tipo");
  const logoUrl = watch("logo_url") ?? "";
  const imagenUrl = watch("imagen_url") ?? "";

  // Logo / imagen elegidos quedan locales (blob:) y se suben recién al guardar.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/promos");
  const cerrar = useCallback(() => { liberar(); onClose(); }, [liberar, onClose]);
  const drawerRef = useDrawerA11y(isOpen, cerrar);

  useEffect(() => {
    if (!isOpen) return;
    if (promoToEdit) {
      const diasArr: number[] = Array.isArray(promoToEdit.dias_semana) ? promoToEdit.dias_semana : [];
      setDias(diasArr);
      reset({
        ...promoToEdit,
        descripcion: promoToEdit.descripcion ?? "",
        entidad: promoToEdit.entidad ?? "",
        logo_url: promoToEdit.logo_url ?? "",
        imagen_url: promoToEdit.imagen_url ?? "",
        alt_texto: promoToEdit.alt_texto ?? "",
        fecha_desde: promoToEdit.fecha_desde ?? "",
        fecha_hasta: promoToEdit.fecha_hasta ?? "",
        dias_semana: diasArr.join(","),
      });
    } else {
      setDias([]);
      reset({
        tipo: "local", titulo: "", descripcion: "", entidad: "",
        logo_url: "", imagen_url: "", fecha_desde: "", fecha_hasta: "", dias_semana: "",
        activo: true, prioridad: 0,
      });
    }
  }, [promoToEdit, isOpen, reset]);
  // Antes un efecto vaciaba el asset del otro tipo al cambiar "tipo". Corría
  // también al ABRIR, con el tipo del render anterior: podía borrar el logo de
  // una promo de banco recién cargada. Ahora el descarte se hace al guardar
  // (ver onSubmit), y cambiar de tipo ida y vuelta no pierde nada.
  // Sincroniza el estado visual de días → el campo del form (CSV).
  const toggleDia = (n: number) => {
    const next = dias.includes(n) ? dias.filter((d) => d !== n) : [...dias, n].sort();
    setDias(next);
    setValue("dias_semana", next.join(","));
  };

  if (!isOpen) return null;

  const onSubmit = async (data: any) => {
    try {
      // Cada tipo usa UN asset: banco → logo; el resto → imagen de fondo.
      const esBanco = data.tipo === "banco";
      try {
        data.logo_url = esBanco ? await subirSiEsLocal(data.logo_url ?? "") : "";
        data.imagen_url = esBanco ? "" : await subirSiEsLocal(data.imagen_url ?? "");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Falló la subida de la imagen.");
        return;
      }

      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) formData.append(key, value === null ? "" : String(value));
      });

      const res = await upsertPromocion(formData, isEditing ? promoToEdit.id : undefined);
      if (res.success) {
        toast.success(isEditing ? "Promoción actualizada" : "Promoción creada");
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
      console.error("[PromoDrawer] upsert falló:", e);
      toast.error("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
    }
  };

  const handleDelete = () => {
    if (!promoToEdit?.id) return;
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!promoToEdit?.id) return;
    setIsDeleting(true);
    try {
      const res = await deletePromocion(promoToEdit.id);
      if (res.success) { toast.success("Promoción eliminada"); setConfirmOpen(false); cerrar(); }
      else { toast.error(res.error || "No se pudo eliminar"); }
    } catch (e) {
      console.error("[PromoDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally { setIsDeleting(false); }
  };


  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div ref={drawerRef} className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl">
        <div className="p-4 md:p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">{isEditing ? "Editar promoción" : "Nueva promoción"}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <form id="promo-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Campo etiqueta="Tipo de promoción" error={errors.tipo?.message}>
              {(p) => (
                <select {...p} {...register("tipo")}>
                  <option value="banco">Banco, tarjeta o billetera</option>
                  <option value="fecha_especial">Fecha especial</option>
                  <option value="local">Promo del local</option>
                </select>
              )}
            </Campo>

            <Campo etiqueta="Título" error={errors.titulo?.message}>
              {(p) => <input {...p} {...register("titulo")} placeholder="20% de descuento" />}
            </Campo>

            {tipo === "banco" && (
              <Campo etiqueta="Banco o billetera" error={errors.entidad?.message}>
                {(p) => <input {...p} {...register("entidad")} placeholder="Galicia, MODO, Cuenta DNI" />}
              </Campo>
            )}

            <Campo etiqueta="Descripción" opcional ayuda="Poné acá el tope, el medio de pago y toda condición que haya que cumplir." error={errors.descripcion?.message}>
              {(p) => <textarea {...p} {...register("descripcion")} rows={3} />}
            </Campo>

            {/* Banco: logo. El resto: foto de fondo. */}
            {tipo === "banco" ? (
              <ImagenCampo
                key="logo"
                etiqueta="Logo del banco o la billetera (opcional). Mejor un PNG con fondo transparente"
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
            ) : (
              <ImagenCampo
                key="imagen"
                etiqueta="Foto de fondo (opcional). Ideal: 1200 × 630 px"
                valor={imagenUrl}
                accion="guardar"
                error={errors.imagen_url?.message as string | undefined}
                onElegir={(file) => {
                  const url = elegir(file);
                  if (url) setValue("imagen_url", url, { shouldValidate: true, shouldDirty: true });
                }}
                onQuitar={() => setValue("imagen_url", "", { shouldValidate: true, shouldDirty: true })}
              />
            )}


            <div role="group" aria-label="Días en que vale">
              <p className="mb-2 text-sm text-neutral-300">Días en que vale</p>
              <div className="flex flex-wrap gap-2">
                {DIAS.map((d) => (
                  <button key={d.n} type="button" onClick={() => toggleDia(d.n)} aria-pressed={dias.includes(d.n)}
                    className={`min-h-11 rounded px-3 text-sm font-medium transition ${
                      dias.includes(d.n) ? "bg-brand-red text-white" : "border border-neutral-700 bg-neutral-950 text-neutral-300"
                    }`}>
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-neutral-400">{dias.length ? "Vale solo los días marcados." : "Sin días marcados, vale todos los días."}</p>
              <input type="hidden" {...register("dias_semana")} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Campo etiqueta="Desde" opcional error={errors.fecha_desde?.message}>
                {(p) => <input {...p} type="date" {...register("fecha_desde")} />}
              </Campo>
              <Campo etiqueta="Hasta" opcional error={errors.fecha_hasta?.message}>
                {(p) => <input {...p} type="date" {...register("fecha_hasta")} />}
              </Campo>
            </div>

            <Campo etiqueta="Prioridad" opcional ayuda="La promo con el número más alto se muestra primero." error={errors.prioridad?.message}>
              {(p) => <input {...p} type="number" inputMode="numeric" min="0" max="999" {...register("prioridad")} />}
            </Campo>

            <div className="rounded border border-neutral-800 bg-neutral-950 px-4 py-2">
              <Casilla etiqueta="Mostrar en el sitio" ayuda="Aparece solo durante las fechas que cargaste." {...register("activo")} />
            </div>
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
            <Button type="submit" form="promo-form" disabled={isSubmitting || isDeleting} className="flex-1">
              {isSubmitting ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen} danger loading={isDeleting}
        title="¿Eliminar esta promoción?"
        message="Deja de verse en el inicio. Queda archivada."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}