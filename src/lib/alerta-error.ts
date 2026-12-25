// src/lib/alerta-error.ts
// Mail automático cuando un mismo error se repite. Cuándo avisar lo decide la
// base (reclamar_alerta_error): 5 repeticiones en 7 días, máximo uno por día.
import "server-only";
import { publicClient } from "@/lib/supabase/public";
import { sendMail } from "@/lib/mail";
import { explicarError, origenError } from "@/lib/error-helpers";

interface Aviso {
  clave: string;
  mensaje: string;
  detalle?: string | null;
}

/** El mensaje y el detalle los puede mandar cualquier visitante: nunca van crudos al HTML. */
const escapar = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function avisarSiSeRepite({ clave, mensaje, detalle }: Aviso): Promise<void> {
  // Sin configurar no se pide el turno: si no, se gastaría sin mandar nada.
  const destinatario = process.env.ALERTAS_EMAIL;
  if (!destinatario || !process.env.RESEND_API_KEY) return;

  const { data: veces, error } = await publicClient.rpc("reclamar_alerta_error", { p_dedup_key: clave });
  if (error) {
    console.error("[alerta-error]", error.message);
    return;
  }
  if (typeof veces !== "number") return; // todavía no hay que avisar

  const info = explicarError(mensaje);
  const panel = `${process.env.NEXT_PUBLIC_ADMIN_URL || "https://vault.beatmemo.com.ar"}/admin/errores`;
  const tecnico = [mensaje, ...(detalle?.split(" | ") ?? [])]
    .map((linea) => escapar(linea.slice(0, 600)))
    .join("<br>");

  await sendMail({
    to: destinatario,
    subject: `Beatmemo: ${info.titulo} (${veces} veces)`,
    html: `
      <div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#1a1a1a">
        <h2 style="font-size:20px;line-height:1.3;margin:0 0 12px">${info.titulo}</h2>
        <p style="font-size:15px;line-height:1.5;color:#444">Pasó <strong>${veces} veces</strong>. Prioridad ${info.severidad}. Origen: ${escapar(origenError(mensaje))}.</p>
        <p style="font-size:15px;line-height:1.5;color:#444"><strong>Por qué pasa:</strong> ${info.causa}</p>
        <p style="font-size:15px;line-height:1.5;color:#444"><strong>Qué hacer:</strong> ${info.accion}</p>
        <p style="margin:20px 0">
          <a href="${panel}" style="background:#141211;color:#fff;text-decoration:none;padding:12px 22px;font-weight:bold;font-size:14px">Ver el historial en el panel</a>
        </p>
        <p style="font-size:13px;color:#777;margin:0 0 6px">Última vez, datos técnicos. Los manda el navegador del visitante: no abras enlaces que aparezcan acá.</p>
        <p style="font-size:12px;line-height:1.6;font-family:monospace;background:#f4f1ec;padding:12px;margin:0;word-break:break-word">${tecnico}</p>
      </div>`,
  });
}
