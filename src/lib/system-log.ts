// src/lib/system-log.ts
// Única puerta para escribir en system_errors (lo que se ve en /admin/errores).
// Nunca rompe a quien la llama: si el registro falla, solo queda en la consola.
import "server-only";
import { publicClient } from "@/lib/supabase/public";
import { avisarSiSeRepite } from "@/lib/alerta-error";

interface EntradaLog {
  /** Mensaje con el origen adelante: "[MenuView] ...". El panel lo separa solo. */
  mensaje: string;
  /** Agrupa repeticiones: misma clave = mismo renglón con contador. */
  clave: string;
  detalle?: string | null;
  url?: string | null;
}

export async function registrarError({ mensaje, clave, detalle, url }: EntradaLog): Promise<void> {
  const claveFinal = clave.slice(0, 200);
  try {
    const { error } = await publicClient.rpc("log_system_error", {
      p_message: mensaje.slice(0, 1000),
      p_stack: detalle?.slice(0, 1000) || null,
      p_dedup_key: claveFinal,
      p_url: url?.slice(0, 500) || null,
    });
    if (error) {
      console.error("[registrarError] no se pudo persistir:", error.message);
      return;
    }
    await avisarSiSeRepite({ clave: claveFinal, mensaje, detalle });
  } catch (e) {
    console.error("[registrarError] no se pudo persistir:", e);
  }
}
