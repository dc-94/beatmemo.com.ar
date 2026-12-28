"use client";
// src/components/admin/MuseoFotoDrawer.tsx
// Alta y edición de una foto del recorrido de /museo.
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import Campo, { Casilla, ResumenErrores } from "./Campo";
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

const ETIQUETAS = {
  imagen_url: "Foto",
  titulo: "Título",
  epoca: "Lugar y época",
  descripcion: "Descripción",
  alt_texto: "Qué se ve en la foto",
};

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
              etiqueta="Foto"
              valor={imagen}
              accion="guardar"
              error={errors.imagen_url?.message}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("imagen_url", url, { shouldValidate: true, shouldDirty: true });
              }}
              onQuitar={() => setValue("imagen_url", "", { shouldDirty: true })}
            />
            <Campo etiqueta="Título" error={errors.titulo?.message}>
              {(p) => <input {...p} {...register("titulo")} maxLength={60} placeholder="The Cavern" />}
            </Campo>
            <Campo etiqueta="Lugar y época" opcional error={errors.epoca?.message}>
              {(p) => <input {...p} {...register("epoca")} maxLength={40} placeholder="Mathew Street, 1961 a 1963" />}
            </Campo>
            <Campo etiqueta="Descripción" opcional error={errors.descripcion?.message}>
              {(p) => <textarea {...p} {...register("descripcion")} maxLength={400} rows={4} placeholder="Qué pasó ahí, en una o dos frases" />}
            </Campo>
            <Campo etiqueta="Qué se ve en la foto" opcional ayuda="Lo leen Google y las personas que no ven la imagen." error={errors.alt_texto?.message}>
              {(p) => <input {...p} {...register("alt_texto")} maxLength={120} placeholder="Los Beatles tocando en un sótano de ladrillo" />}
            </Campo>
            <div className="rounded border border-neutral-800 bg-neutral-950 px-4 py-2">
              <Casilla etiqueta="Visible en el sitio" {...register("activo")} />
            </div>
          </form>
        </div>

        <div className="shrink-0 border-t border-neutral-800 p-4 md:p-6">
          <ResumenErrores errores={errors} etiquetas={ETIQUETAS} />
          <div className="flex flex-wrap gap-3">
          {foto && (
            <Button variant="danger" onClick={() => setConfirmar(true)} disabled={ocupado}>
              Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={cerrar} disabled={ocupado}>Cancelar</Button>
          <Button type="submit" form="museo-foto-form" disabled={ocupado} className="flex-1">
            {isSubmitting ? "Guardando…" : "Guardar"}
          </Button>
          </div>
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
