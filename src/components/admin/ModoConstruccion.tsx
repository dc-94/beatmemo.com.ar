"use client";
// src/components/admin/ModoConstruccion.tsx
// Tilde que cierra o abre el sitio público. Va aparte del formulario de
// Configuración: se aplica al confirmar, no al tocar "Guardar configuración".
import { useState } from "react";
import { toast } from "sonner";
import { cambiarModoConstruccion } from "@/actions/config-sitio";
import ConfirmTipeo from "@/components/ui/ConfirmTipeo";
import { PALABRA_CONSTRUCCION, normalizarPalabra } from "@/lib/validations/construccion";

export default function ModoConstruccion({ activo, puedeCambiar }: { activo: boolean; puedeCambiar: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const confirmar = async (palabra: string) => {
    setGuardando(true);
    try {
      const res = await cambiarModoConstruccion({ activo: !activo, palabra });
      if (res.success) {
        toast.success(activo ? "Listo: el sitio completo está publicado" : "Listo: el sitio está en construcción");
        setConfirmando(false);
      } else {
        toast.error(res.error || "No se pudo cambiar.");
      }
    } catch (e) {
      console.error("[ModoConstruccion]", e);
      toast.error("Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section
      className={`max-w-2xl rounded border p-4 ${activo ? "border-amber-400/50 bg-amber-400/10" : "border-neutral-800"}`}
    >
      <label className={`flex items-start gap-3 ${puedeCambiar ? "cursor-pointer" : "cursor-not-allowed"}`}>
        {/* El tilde muestra lo que está publicado: cambia recién cuando se confirma. */}
        <input
          type="checkbox"
          checked={activo}
          disabled={!puedeCambiar || guardando}
          onChange={() => setConfirmando(true)}
          className="mt-0.5 w-5 h-5 shrink-0 accent-brand-red-100"
        />
        <span>
          <span className="block text-sm text-white font-medium">Sitio en construcción</span>
          <span className="block mt-1 text-sm text-neutral-400 leading-relaxed">
            {activo
              ? "Ahora el público ve solo el aviso, la agenda, el Rooftop y la carta."
              : "Al activarlo, el público ve solo un aviso, la agenda, el Rooftop y la carta."}
          </span>
          {!puedeCambiar && (
            <span className="block mt-1 text-xs text-neutral-500">Solo un superadmin puede cambiarlo.</span>
          )}
        </span>
      </label>

      {confirmando && (
        <ConfirmTipeo
          titulo={activo ? "Publicar el sitio completo" : "Poner el sitio en construcción"}
          mensaje={
            activo
              ? "El público va a ver todas las páginas otra vez, con lo que esté cargado en el panel."
              : "Inicio pasa a mostrar el aviso, y Pub, Museo y Nosotros quedan cerradas. El panel sigue funcionando igual."
          }
          palabra={PALABRA_CONSTRUCCION}
          normalizar={normalizarPalabra}
          peligro={!activo}
          cargando={guardando}
          onConfirm={confirmar}
          onCancel={() => setConfirmando(false)}
        />
      )}
    </section>
  );
}
