// src/lib/mail.ts
// Correos automáticos del panel (invitaciones y avisos de error).
import "server-only";
import { Resend } from "resend";
import { LEGAL } from "@/lib/config";

const FROM = process.env.RESEND_FROM || "Beatmemo <no-reply@beatmemo.com.ar>";

interface MailInput { to: string; subject: string; html: string; text?: string }

/** Best-effort: nunca tira. Si falla, logueamos y seguimos. */
export async function sendMail({ to, subject, html }: MailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[mail] RESEND_API_KEY sin configurar; se omite el envío a", to);
    return false;
  }
  try {
    // Acá y no arriba del archivo: sin clave, el constructor tira error y
    // rompería cualquier página que importe este módulo.
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to,
      subject,
      html,
      replyTo: LEGAL.email, // un buzón que alguien lee
    });
    if (error) { console.error("[mail] Resend:", error); return false; }
    return true;
  } catch (e) {
    console.error("[mail] falló el envío a", to, e);
    return false;
  }
}