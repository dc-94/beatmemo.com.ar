"use client";
// src/components/admin/editor/useImagenesLocales.ts
// La imagen elegida queda LOCAL (blob:) hasta "Publicar" / "Guardar".
// Lo usan el editor visual (Fase 4) y los drawers del admin (Fase 6).
//  - Elegir → URL blob: al instante (se ve en el formulario y en el espejo).
//  - Publicar → se sube cada blob a Cloudinary y se guarda la URL final.
//  - Descartar / salir → se liberan los blobs; en Cloudinary no queda nada huérfano.
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { problemaConImagen, subirImagen, type CarpetaCloudinary } from "@/lib/cloudinary-upload";

export function useImagenesLocales(folder: CarpetaCloudinary) {
  const archivos = useRef(new Map<string, File>());

  // Al desmontar el editor: liberar la memoria de todos los blobs.
  useEffect(() => {
    const mapa = archivos.current;
    return () => {
      mapa.forEach((_, url) => URL.revokeObjectURL(url));
      mapa.clear();
    };
  }, []);

  /** Devuelve la URL local para el borrador, o null si el archivo no sirve. */
  const elegir = useCallback((file: File): string | null => {
    const problema = problemaConImagen(file);
    if (problema) {
      toast.error(problema);
      return null;
    }
    const url = URL.createObjectURL(file);
    archivos.current.set(url, file);
    return url;
  }, []);

  /**
   * Reemplaza cada blob: por su URL de Cloudinary. Sube cada archivo una sola
   * vez aunque se use en dos lugares. Lo ya subido pasa sin tocar.
   */
  const subirPendientes = useCallback(
    async (urls: string[]): Promise<Map<string, string>> => {
      const resultado = new Map<string, string>();
      for (const url of new Set(urls)) {
        if (!url.startsWith("blob:")) continue;
        const file = archivos.current.get(url);
        if (!file) throw new Error("Una imagen local se perdió. Elegila de nuevo.");
        resultado.set(url, await subirImagen(file, folder));
      }
      return resultado;
    },
    [folder]
  );

  /** Atajo para formularios de una sola imagen (drawers): blob → URL final; lo demás pasa igual. */
  const subirSiEsLocal = useCallback(
    async (url: string): Promise<string> => (await subirPendientes([url])).get(url) ?? url,
    [subirPendientes]
  );

  /** Libera los blobs que ya no se usan (tras publicar o descartar). */
  const liberar = useCallback((enUso: string[] = []) => {
    const vivos = new Set(enUso);
    archivos.current.forEach((_, url) => {
      if (vivos.has(url)) return;
      URL.revokeObjectURL(url);
      archivos.current.delete(url);
    });
  }, []);

  return { elegir, subirPendientes, subirSiEsLocal, liberar };
}
