"use client";
// src/components/admin/MuseoFotoDrawer.tsx
// Alta y edición de una foto del recorrido de /museo.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import ConfirmDialog from "../ui/ConfirmDialog";
import Button from "../ui/Button";
import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { upsertFotoMuseo, deleteFotoMuseo } from "@/actions/museo-galeria";
import { museoFotoSchema } from "@/lib/validations/museo-galeria";
import type { FotoRecorridoAdmin } from "@/lib/contenido-relacionado";

type Entrada = z.input<typeof museoFotoSchema>;
type Salida = z.output<typeof museoFotoSchema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** undefined = foto nueva. */
  foto?: FotoRecorridoAdmin;
}

const valores = (f?: FotoRecorridoAdmin): Entrada => ({
  imagen_url: f?.imagen_url ?? "",
  titulo: f?.titulo ?? "",
  epoca: f?.epoca ?? "",
  descripcion: f?.descripcion ?? "",
  alt_texto: f?.alt_texto ?? "",
  activo: f?.activo ?? true,
});

const inputCls = "w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none text-sm";

export default function MuseoFotoDrawer({ isOpen, onClose, foto }: Props) {
  const [borrando, setBorrando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  // La foto elegida queda local (blob:) y se sube a Cloudinary recién al guardar.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/museo");
  const cerrar = useCallback(() => {
    liberar();
    onClose();
  }, [liberar, onClose]);
  const drawerRef = useDrawerA11y(isOpen, cerrar);

  const {
    register, handleSubmit, setValue, watch, reset, setError,
    formState: { errors, isSubmitting },
  } = useForm<Entrada, unknown, Salida>({ resolver: zodResolver(museoFotoSchema), defaultValues: valores(foto) });

  useEffect(() => {
    if (isOpen) reset(valores(foto));
  }, [foto, isOpen, reset]);

  const imagen = watch("imagen_url") ?? "";
  if (!isOpen) return null;

  const onSubmit = async (datos: Salida) => {
    let imagen_url: string;
    try {
      imagen_url = await subirSiEsLocal(datos.imagen_url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falló la subida de la imagen.");
      return;
    }
    // Si el guardado falla, reintentar no vuelve a subir la misma foto.
    if (imagen_url !== datos.imagen_url) setValue("imagen_url", imagen_url);

    const fd = new FormData();
    Object.entries({ ...datos, imagen_url }).forEach(([k, v]) => fd.append(k, String(v)));
    if (foto) fd.append("id", foto.id);

    try {
      const res = await upsertFotoMuseo(fd);
      if (res.success) {
        toast.success(foto ? "Foto actualizada" : "Foto agregada");
        cerrar();
        return;
      }
      Object.entries(res.fieldErrors ?? {}).forEach(([campo, msgs]) => {
        if (msgs?.[0]) setError(campo as keyof Entrada, { type: "server", message: msgs[0] });
      });
      toast.error(res.error ?? "Revisá los campos marcados");
    } catch (e) {
      console.error("[MuseoFotoDrawer]", e);
      toast.error("No se pudo guardar. Revisá tu conexión.");
    }
  };

  const eliminar = async () => {
    if (!foto) return;
    setBorrando(true);
    try {
      const res = await deleteFotoMuseo(foto.id);
      if (res.success) {
        toast.success("Foto eliminada");
        setConfirmar(false);
        cerrar();
      } else {
        toast.error(res.error ?? "No se pudo eliminar");
      }
    } catch (e) {
      console.error("[MuseoFotoDrawer] delete", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally {
      setBorrando(false);
    }
  };

  const ocupado = isSubmitting || borrando;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={foto ? "Editar foto del recorrido" : "Nueva foto del recorrido"}
        className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl"
      >
        <div className="p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">{foto ? "Editar foto del recorrido" : "Nueva foto del recorrido"}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="museo-foto-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <ImagenCampo
              etiqueta="Imagen"
              valor={imagen}
              accion="guardar"
              error={errors.imagen_url?.message}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("imagen_url", url, { shouldValidate: true, shouldDirty: true });
              }}
              onQuitar={() => setValue("imagen_url", "", { shouldDirty: true })}
            />
            <Campo id="mf-titulo" etiqueta="Título *" error={errors.titulo?.message}>
              <input id="mf-titulo" {...register("titulo")} maxLength={60} placeholder="The Cavern" className={inputCls} />
            </Campo>
            <Campo id="mf-epoca" etiqueta="Lugar y época" error={errors.epoca?.message}>
              <input id="mf-epoca" {...register("epoca")} maxLength={40} placeholder="Matthew Street · 1961–1963" className={inputCls} />
            </Campo>
            <Campo id="mf-descripcion" etiqueta="Descripción" error={errors.descripcion?.message}>
              <textarea id="mf-descripcion" {...register("descripcion")} maxLength={400} rows={4} placeholder="Qué pasó ahí, en una o dos frases." className={inputCls} />
            </Campo>
            <Campo id="mf-alt" etiqueta="Qué se ve en la foto (para Google y personas ciegas)" error={errors.alt_texto?.message}>
              <input id="mf-alt" {...register("alt_texto")} maxLength={120} placeholder="Los Beatles tocando en un sótano de ladrillo" className={inputCls} />
            </Campo>
            <label className="flex items-center gap-2 cursor-pointer text-white text-sm p-4 bg-neutral-950 border border-neutral-800 rounded">
              <input type="checkbox" {...register("activo")} className="w-4 h-4 accent-brand-red" /> Visible en el sitio
            </label>
          </form>
        </div>

        <div className="p-6 border-t border-neutral-800 flex flex-wrap gap-3 mb-24">
          {foto && (
            <Button variant="danger" onClick={() => setConfirmar(true)} disabled={ocupado}>
              Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={cerrar} disabled={ocupado}>Cancelar</Button>
          <Button type="submit" form="museo-foto-form" disabled={ocupado} className="flex-1">
            {isSubmitting ? "Guardando…" : foto ? "Actualizar" : "Guardar"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmar}
        danger
        loading={borrando}
        title="¿Eliminar esta foto?"
        message="La foto deja de formar parte del recorrido del museo."
        confirmLabel="Eliminar"
        onConfirm={eliminar}
        onCancel={() => setConfirmar(false)}
      />
    </>
  );
}

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-neutral-400 mb-1">{etiqueta}</label>
      {children}
      {error && <p role="alert" className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
