// src/lib/cloudinary-upload.ts
// Subida FIRMADA directa del navegador a Cloudinary (Fase 4: subir al publicar).
//
// Por qué directa y no vía Server Action: una action tiene tope de 1 MB por
// defecto y Vercel corta a 4.5 MB; una foto de 8 MB no pasaría. Así el archivo
// va del navegador a Cloudinary y nuestro server solo firma (con el secret,
// que nunca sale de ahí). La firma exige sesión de admin (/api/cloudinary-sign).
import { esImagenGuardable } from "@/lib/validations/imagen";

// Fuente única de carpetas: la usan el navegador (tipo) y /api/cloudinary-sign (allowlist).
export const CARPETAS_CLOUDINARY = [
  "beatmemo/hero", "beatmemo/pub", "beatmemo/espacio", "beatmemo/shows",
  "beatmemo/whisky", "beatmemo/promos", "beatmemo/audioguia",
  "beatmemo/museo", "beatmemo/rooftop",
] as const;
export type CarpetaCloudinary = (typeof CARPETAS_CLOUDINARY)[number];

export const IMAGEN_TIPOS = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const IMAGEN_MAX_BYTES = 10 * 1024 * 1024;

/** Validación previa en el navegador (UX). Cloudinary vuelve a validar el archivo. */
export function problemaConImagen(file: File): string | null {
  if (!(IMAGEN_TIPOS as readonly string[]).includes(file.type)) return "Formato no permitido. Usá JPG, PNG, WebP o AVIF.";
  if (file.size > IMAGEN_MAX_BYTES) return "La imagen pesa más de 10 MB.";
  return null;
}

export async function subirImagen(file: File, folder: CarpetaCloudinary): Promise<string> {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
  if (!cloud || !apiKey) throw new Error("Cloudinary no está configurado.");

  const problema = problemaConImagen(file);
  if (problema) throw new Error(problema);

  // 1) Firma: el server firma SOLO { folder, timestamp } y valida ambos.
  const timestamp = Math.round(Date.now() / 1000);
  const firma = await fetch("/api/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder, timestamp }),
  });
  if (!firma.ok) throw new Error(firma.status === 401 ? "Tu sesión expiró. Volvé a entrar." : "No se pudo autorizar la subida.");
  const { signature } = (await firma.json()) as { signature?: unknown };
  if (typeof signature !== "string") throw new Error("No se pudo autorizar la subida.");

  // 2) Subida.
  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", apiKey);
  fd.append("timestamp", String(timestamp));
  fd.append("folder", folder);
  fd.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, {
    method: "POST",
    body: fd,
  });
  const data = (await res.json().catch(() => null)) as { secure_url?: unknown; error?: { message?: string } } | null;
  if (!res.ok || typeof data?.secure_url !== "string") {
    throw new Error(data?.error?.message ? `Cloudinary: ${data.error.message}` : "Falló la subida de la imagen.");
  }
  // Defensa en profundidad: nunca guardamos algo que no sea de nuestra cuenta.
  if (!esImagenGuardable(data.secure_url)) throw new Error("Cloudinary devolvió una URL inesperada.");
  return data.secure_url;
}
