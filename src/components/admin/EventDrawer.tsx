// src/components/admin/EventDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Campo, { Casilla, ResumenErrores } from "./Campo";
import ImagenCampo from "./editor/ImagenCampo";
import { useImagenesLocales } from "./editor/useImagenesLocales";
import { upsertEvento, deleteEvento } from "@/actions/eventos";
import { eventSchema } from "@/lib/validations/eventos";
import { toast } from "sonner"; 
import { useCallback, useEffect, useState } from "react";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";


interface Ciclo {
  id: string;
  nombre: string;
  tipo: string;
}

interface DrawerProps {
  ciclos: Ciclo[];
  isOpen: boolean;
  onClose: () => void;
  eventToEdit?: any;
  userRole?: string;
}

// Nombres para el aviso de "Revisá: …".
const ETIQUETAS = {
  tipo: "Tipo de evento",
  ciclo_id: "Ciclo",
  titulo: "Título",
  integrantes: "Integrantes",
  fecha: "Fecha",
  hora: "Hora",
  descripcion: "Descripción",
  precio: "Precio de la entrada",
  url_imagen: "Imagen",
};

export default function EventDrawer({ ciclos, isOpen, onClose, eventToEdit, userRole }: DrawerProps) {
  const isEditing = !!eventToEdit;
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Sin rol conocido asumimos el peor caso (permanente). Over-warnear es seguro;
  // decir "recuperable" cuando en realidad borra es la falla peligrosa.
  const borradoPermanente = userRole !== "CM";
  const { register, handleSubmit, setValue, watch, reset, setError, clearErrors, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: { es_gratuito: false, precio: null, tipo: "SHOW", ciclo_id: "" },
  });

  // El flyer elegido queda local (blob:) y se sube a Cloudinary recién al guardar.
  const { elegir, subirSiEsLocal, liberar } = useImagenesLocales("beatmemo/shows");
  const cerrar = useCallback(() => { liberar(); onClose(); }, [liberar, onClose]);

  const drawerRef = useDrawerA11y(isOpen, cerrar);

  const esGratuito = watch("es_gratuito");
  const tipoEvento = watch("tipo");
  const esShow = tipoEvento === "SHOW";
  const urlImagen = watch("url_imagen") ?? "";
  const ciclosFiltrados = ciclos.filter((c) => c.tipo === tipoEvento);
 

  useEffect(() => {
    if (!isOpen) return;  // ← solo actuar cuando está abierto
    if (eventToEdit) {
      const tipoDelEvento = eventToEdit.tipo || "SHOW";
      reset({
        ...eventToEdit,
        tipo: tipoDelEvento,
        ciclo_id: eventToEdit.ciclo_id || "",
      });
    } else {
      reset({
        es_gratuito: false, precio: null, tipo: "SHOW", ciclo_id: "",
        titulo: "", fecha: "", hora: "", descripcion: "", integrantes: "", url_imagen: "",
      });
    }
  }, [eventToEdit, isOpen, reset]);   // ← isOpen agregado
 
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

      if (data.es_gratuito) data.precio = null;

      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined) return;
        formData.append(key, value === null ? "" : String(value));
      });

      const response = await upsertEvento(formData, isEditing ? eventToEdit.id : undefined);
      if (response.success) {
        toast.success(isEditing ? "Evento actualizado" : "Evento creado");
        cerrar();
      } else {
        if (response.fieldErrors) {
          Object.entries(response.fieldErrors).forEach(([campo, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs;
            if (msg) setError(campo as any, { type: "server", message: msg });
          });
        }
        toast.error(response.error || "Revisá los campos marcados");
      }
    } catch (e) {
      console.error("[EventDrawer] upsert falló:", e);
      toast.error("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
    }
  };
  // LÓGICA DE BORRADO
   const handleDelete = () => {
    if (!eventToEdit?.id) return;
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!eventToEdit?.id) return;
    setIsDeleting(true);
    try {
      const response = await deleteEvento(eventToEdit.id);
      if (response.success) {
        toast.success(borradoPermanente ? "Evento eliminado" : "Evento archivado");
        setConfirmOpen(false);
        cerrar();
      } else {
        toast.error(response.error || "No se pudo eliminar el evento");
      }
    } catch (e) {
      console.error("[EventDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión y probá de nuevo.");
    } finally {
      setIsDeleting(false);
    }
  };


  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={cerrar} />
      
      <div ref={drawerRef} className="fixed top-0 right-0 h-full w-full md:w-[60%] lg:w-[40%] bg-neutral-950 border-l border-neutral-800 z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        <div className="p-6 border-b border-neutral-800 bg-neutral-900 flex justify-between">
          <h2 className="text-xl font-bold text-white">{isEditing ? "Editar evento" : "Nuevo evento"}</h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="toque text-white">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="event-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Tipo de evento" error={errors.tipo?.message}>
                {(p) => (
                  <select {...p} {...register("tipo")} onChange={(e) => { register("tipo").onChange(e); setValue("ciclo_id", ""); clearErrors(["titulo", "ciclo_id"]); }}>
                    <option value="SHOW">Show o concierto</option>
                    <option value="EVENTO_CULTURAL">Evento cultural</option>
                  </select>
                )}
              </Campo>
              <Campo
                etiqueta="Ciclo"
                opcional={esShow}
                ayuda={esShow ? "Agrupa fechas que se repiten." : "Hace falta si no ponés un título."}
                error={errors.ciclo_id?.message}
              >
                {(p) => (
                  <select {...p} {...register("ciclo_id")}>
                    <option value="">Sin ciclo</option>
                    {ciclosFiltrados.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                )}
              </Campo>
            </div>

            <Campo
              etiqueta={esShow ? "Título" : "Título propio"}
              opcional={!esShow}
              ayuda={esShow ? undefined : "Si lo dejás vacío, se muestra el nombre del ciclo."}
              error={errors.titulo?.message}
            >
              {(p) => <input {...p} {...register("titulo")} placeholder={esShow ? "Nombre de la banda o del artista" : undefined} />}
            </Campo>

            {esShow && (
              <Campo etiqueta="Integrantes" opcional ayuda="Separá los nombres con comas: se muestran como lista." error={errors.integrantes?.message}>
                {(p) => <textarea {...p} {...register("integrantes")} rows={2} placeholder="Ana Pérez, Juan Gómez" />}
              </Campo>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Campo etiqueta="Fecha" error={errors.fecha?.message}>
                {(p) => <input {...p} type="date" {...register("fecha")} />}
              </Campo>
              <Campo etiqueta="Hora de inicio" error={errors.hora?.message}>
                {(p) => <input {...p} type="time" {...register("hora")} />}
              </Campo>
            </div>

            <Campo etiqueta="Descripción" opcional error={errors.descripcion?.message}>
              {(p) => <textarea {...p} {...register("descripcion")} rows={3} placeholder="Qué se va a escuchar o a ver, en dos o tres frases" />}
            </Campo>

            <div className="space-y-3 rounded border border-neutral-800 bg-neutral-900 p-4">
              <Casilla etiqueta="La entrada es gratuita" {...register("es_gratuito")} />
              {!esGratuito && (
                <Campo etiqueta="Precio de la entrada, en pesos" opcional ayuda="Si lo dejás vacío, el sitio dice «Consultá el valor»." error={errors.precio?.message}>
                  {(p) => <input {...p} type="number" inputMode="decimal" min="0" step="0.01" {...register("precio")} placeholder="15000" />}
                </Campo>
              )}
            </div>

            {/* Local hasta guardar */}
            <ImagenCampo
              etiqueta="Imagen del evento"
              valor={urlImagen}
              accion="guardar"
              error={errors.url_imagen?.message as string | undefined}
              onElegir={(file) => {
                const url = elegir(file);
                if (url) setValue("url_imagen", url, { shouldValidate: true, shouldDirty: true });
              }}
            />
          </form>    
        </div>

        {/* FOOTER fijo: el form scrollea arriba, esto queda siempre visible */}
        <div className="shrink-0 p-4 md:p-6 border-t border-neutral-800 bg-neutral-900">
          <ResumenErrores errores={errors} etiquetas={ETIQUETAS} />
          <div className="flex flex-col md:flex-row gap-3">
            {isEditing && (
              <Button variant="danger" onClick={handleDelete} disabled={isDeleting || isSubmitting} className="w-full md:w-auto">
                {isDeleting ? "Borrando…" : "Eliminar"}
              </Button>
            )}
            <Button variant="ghost" onClick={cerrar} disabled={isSubmitting || isDeleting}>Cancelar</Button>
            <Button type="submit" form="event-form" disabled={isSubmitting || isDeleting} className="flex-1">
              {isSubmitting ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </div>
        
      </div>
     <ConfirmDialog
        open={confirmOpen}
        danger
        loading={isDeleting}
        title="¿Eliminar este evento?"
        message={
          borradoPermanente
            ? "Se elimina de forma permanente. Esta acción no se puede deshacer."
            : "El evento se archivará y dejará de mostrarse en el sitio. Un superadmin puede recuperarlo."
        }
        confirmLabel={borradoPermanente ? "Eliminar definitivamente" : "Archivar evento"}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}