"use client";
// src/components/admin/rooftop/useFormularioRooftop.ts
// Lo común a los dos formularios del Rooftop (textos que se publican y panel de
// un elemento): valores, errores por campo y guardado. El orden siempre es
// validar → subir las fotos nuevas → guardar: si algo está mal, no se sube nada.
import { useCallback, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useImagenesLocales } from "../editor/useImagenesLocales";
import type { ActionResponse } from "@/lib/guard";
import type { Valor, Valores } from "@/lib/rooftop-registro";

export function useFormularioRooftop(inicial: Valores, esquema: z.ZodType) {
  const [valores, setValores] = useState<Valores>(inicial);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const { elegir, subirPendientes, liberar } = useImagenesLocales("beatmemo/rooftop");

  const cambiar = useCallback((nombre: string, valor: Valor) => {
    setValores((v) => ({ ...v, [nombre]: valor }));
    setErrores((e) => ({ ...e, [nombre]: "" }));
  }, []);

  const reiniciar = useCallback((v: Valores) => {
    setValores(v);
    setErrores({});
    liberar();
  }, [liberar]);

  const marcar = (porCampo: Record<string, string[] | undefined>) =>
    setErrores(Object.fromEntries(Object.entries(porCampo).map(([k, m]) => [k, m?.[0] ?? ""])));

  /** Devuelve lo guardado, o null si no se guardó (ya avisó por qué). */
  const guardar = async (accion: (datos: Valores) => Promise<ActionResponse>): Promise<Valores | null> => {
    const revision = esquema.safeParse(valores);
    if (!revision.success) {
      marcar(z.flattenError(revision.error).fieldErrors as Record<string, string[] | undefined>);
      toast.error("Revisá los campos marcados.");
      return null;
    }
    setGuardando(true);
    try {
      const datos = revision.data as Valores;
      const subidas = await subirPendientes(Object.values(datos).flat().filter((v): v is string => typeof v === "string"));
      const final = (v: string) => subidas.get(v) ?? v;
      const conUrls = (origen: Valores): Valores =>
        Object.fromEntries(
          Object.entries(origen).map(([k, v]) => [k, Array.isArray(v) ? v.map(final) : typeof v === "string" ? final(v) : v])
        );
      // Si el guardado falla, reintentar no vuelve a subir las mismas fotos.
      setValores(conUrls);

      const listo = conUrls(datos);
      const res = await accion(listo);
      if (res.success) return listo;
      marcar(res.fieldErrors ?? {});
      toast.error(res.error ?? "No se pudo guardar.");
      return null;
    } catch (e) {
      console.error("[Rooftop]", e);
      toast.error(e instanceof Error ? e.message : "No se pudo guardar. Revisá tu conexión.");
      return null;
    } finally {
      setGuardando(false);
    }
  };

  return { valores, errores, guardando, cambiar, elegir, guardar, reiniciar };
}
