"use client";
// src/components/admin/rooftop/ItemRooftopDrawer.tsx
// Alta y edición de un elemento de cualquiera de las 4 listas del Rooftop.
// Se monta al abrir y se desmonta al cerrar: siempre arranca limpio.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import CamposRooftop from "./CamposRooftop";
import { useFormularioRooftop } from "./useFormularioRooftop";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Button from "@/components/ui/Button";
import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { eliminarItemRooftop, guardarItemRooftop } from "@/actions/rooftop";
import { ESQUEMAS_LISTA } from "@/lib/validations/rooftop";
import { valoresIniciales, type ItemRooftop, type ListaRooftop, type Valor } from "@/lib/rooftop-registro";

interface Props {
  lista: ListaRooftop;
  /** null = elemento nuevo. */
  item: ItemRooftop | null;
  onCerrar: () => void;
  /** Avisa cada cambio, para la vista en vivo. null al cerrar. */
  onBorrador: (item: ItemRooftop | null) => void;
}

/** id del elemento que todavía no se guardó (solo para la vista en vivo). */
const ID_NUEVO = "nuevo";

export default function ItemRooftopDrawer({ lista, item, onCerrar, onBorrador }: Props) {
  const [borrando, setBorrando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const conMedidas = lista.tabla === "rooftop_galeria";

  const { valores, errores, guardando, cambiar, elegir, guardar } = useFormularioRooftop(
    { ...valoresIniciales(lista.campos, item), ...(conMedidas && item ? { ancho: item.ancho, alto: item.alto } : {}) },
    ESQUEMAS_LISTA[lista.tabla]
  );
  const id = item?.id ?? ID_NUEVO;
  useEffect(() => onBorrador({ ...valores, id, activo: valores.activo === true }), [valores, id, onBorrador]);
  useEffect(() => () => onBorrador(null), [onBorrador]);

  const ocupado = guardando || borrando;
  const cerrar = () => {
    if (!ocupado) onCerrar();
  };
  const drawerRef = useDrawerA11y(!confirmar, cerrar);

  const alCambiar = (nombre: string, valor: Valor) => {
    cambiar(nombre, valor);
    // Descubrí: se mide la foto apenas se elige (la forma arma la grilla).
    if (conMedidas && nombre === "imagen_url" && typeof valor === "string" && valor) {
      medir(valor)
        .then(({ ancho, alto }) => {
          cambiar("ancho", ancho);
          cambiar("alto", alto);
        })
        .catch(() => {
          cambiar("imagen_url", "");
          toast.error("No se pudo leer esa imagen. Probá con otra.");
        });
    }
  };

  const onSubmit = async () => {
    const guardado = await guardar((datos) => guardarItemRooftop(lista.tabla, item?.id ?? null, datos));
    if (!guardado) return;
    toast.success("Guardado");
    onCerrar();
  };

  const eliminar = async () => {
    if (!item) return;
    setBorrando(true);
    try {
      const res = await eliminarItemRooftop(lista.tabla, item.id);
      if (res.success) {
        toast.success("Eliminado");
        onCerrar();
      } else {
        toast.error(res.error ?? "No se pudo eliminar.");
      }
    } catch (e) {
      console.error("[ItemRooftopDrawer]", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally {
      setBorrando(false);
      setConfirmar(false);
    }
  };

  const titulo = item ? `Editar ${lista.singular}` : `${lista.genero === "f" ? "Nueva" : "Nuevo"} ${lista.singular}`;

  return (
    <>
      {/* En pantallas grandes el panel se abre del lado del formulario y sin tapar:
          así se ve en la vista en vivo lo que se está cargando. */}
      <div className="fixed inset-0 bg-black/60 lg:bg-transparent z-40" onClick={cerrar} />
      <div ref={drawerRef} role="dialog" aria-modal="true" aria-label={titulo} className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl lg:left-64 lg:right-auto lg:w-[max(20rem,calc((100vw-16rem)*0.42))] lg:border-r lg:border-white/10">
        <div className="p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">{titulo}</h2>
          {lista.tabla === "rooftop_tipos_evento" && (valores.titulo_strong || valores.titulo_light) && (
            <p className="mt-2 whitespace-pre-wrap text-lg uppercase text-neutral-200" aria-label="Así se ve el título">
              <strong className="font-extrabold">{valores.titulo_strong}</strong>
              <span className="font-light">{valores.titulo_light}</span>
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form
            id="rooftop-item-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void onSubmit();
            }}
          >
            <fieldset disabled={ocupado} className="space-y-4 min-w-0 border-0 p-0 m-0">
              <CamposRooftop campos={lista.campos} valores={valores} errores={errores} accion="guardar" onCambio={alCambiar} elegir={elegir} />
            </fieldset>
          </form>
        </div>

        <div className="p-6 border-t border-neutral-800 flex flex-wrap gap-3 mb-24">
          {item && (
            <Button type="button" variant="danger" onClick={() => setConfirmar(true)} disabled={ocupado}>
              Eliminar
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={cerrar} disabled={ocupado}>Cancelar</Button>
          <Button type="submit" form="rooftop-item-form" disabled={ocupado} className="flex-1">
            {guardando ? "Guardando…" : item ? "Actualizar" : "Guardar"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmar}
        danger
        loading={borrando}
        title={`¿Eliminar ${lista.genero === "f" ? "esta" : "este"} ${lista.singular}?`}
        message="Deja de verse en el panel y en la página del Rooftop."
        confirmLabel="Eliminar"
        onConfirm={eliminar}
        onCancel={() => setConfirmar(false)}
      />
    </>
  );
}

function medir(url: string): Promise<{ ancho: number; alto: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ ancho: img.naturalWidth, alto: img.naturalHeight });
    img.onerror = reject;
    img.src = url;
  });
}
