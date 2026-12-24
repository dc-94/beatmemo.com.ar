// src/app/api/cloudinary-sign/route.ts
// Firma subidas directas navegador → Cloudinary (ver lib/cloudinary-upload.ts).
//
// Firmamos SOLO lo que armamos acá ({ folder, timestamp }), nunca un objeto
// que mande el cliente: con una sesión robada no se pueden firmar parámetros
// peligrosos (public_id para pisar una imagen existente, overwrite,
// notification_url, eager…). Era necesario aceptar "lo que manda el widget"
// solo mientras existía el widget de Cloudinary; ya no.
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { createClient } from "@/lib/supabase/server";
import { CARPETAS_CLOUDINARY } from "@/lib/cloudinary-upload";

const CARPETAS_OK = new Set<string>(CARPETAS_CLOUDINARY);
// Cloudinary rechaza firmas de más de 1 h; damos 10 min de margen por relojes desfasados.
const MAX_DESFASE_SEG = 10 * 60;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { data: rol } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (rol?.role !== "SUPERADMIN" && rol?.role !== "CM") {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { folder?: unknown; timestamp?: unknown } | null;
  const folder = body?.folder;
  const timestamp = body?.timestamp;

  if (typeof folder !== "string" || !CARPETAS_OK.has(folder)) {
    return NextResponse.json({ error: "Carpeta no permitida" }, { status: 400 });
  }
  const ahora = Math.round(Date.now() / 1000);
  if (typeof timestamp !== "number" || !Number.isInteger(timestamp) || Math.abs(ahora - timestamp) > MAX_DESFASE_SEG) {
    return NextResponse.json({ error: "Timestamp inválido" }, { status: 400 });
  }

  const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, process.env.CLOUDINARY_API_SECRET!);
  return NextResponse.json({ signature });
}
