// src/actions/log-client-error.ts
"use server";

import { headers } from "next/headers";
import { registrarError } from "@/lib/system-log";

/**
 * "iPhone iOS 15.4 · Safari 15 · dentro de Instagram".
 * Se lee en el servidor, así ningún componente tiene que mandarlo.
 */
function describirNavegador(ua: string): string {
  const version = (re: RegExp) => ua.match(re)?.[1];

  const ios = version(/(?:iPhone )?OS (\d+[_.]\d+)/)?.replace("_", ".");
  const android = version(/Android (\d+)/);
  const sistema = /iPhone/.test(ua) ? `iPhone iOS ${ios ?? "?"}`
    : /iPad/.test(ua) ? `iPad iOS ${ios ?? "?"}`
    : /Android/.test(ua) ? `Android ${android ?? "?"}`
    : /Windows/.test(ua) ? "Windows"
    : /Mac OS X/.test(ua) ? "Mac"
    : "Sistema desconocido";

  // El orden importa: Samsung, Edge y Opera también dicen "Chrome".
  const NAVEGADORES: [string, RegExp][] = [
    ["Samsung Internet", /SamsungBrowser\/(\d+)/],
    ["Edge", /Edg(?:A|iOS)?\/(\d+)/],
    ["Opera", /OPR\/(\d+)/],
    ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/],
    ["Chrome", /(?:Chrome|CriOS)\/(\d+)/],
    ["Safari", /Version\/(\d+)/],
  ];
  const encontrado = NAVEGADORES.find(([, re]) => re.test(ua));
  const navegador = encontrado ? `${encontrado[0]} ${version(encontrado[1])}` : null;

  // Los navegadores internos de las apps son los que más fallan.
  const app = /Instagram/.test(ua) ? "dentro de Instagram"
    : /FBAN|FBAV|FB_IAB/.test(ua) ? "dentro de Facebook"
    : /musical_ly|TikTok|Bytedance/i.test(ua) ? "dentro de TikTok"
    : /; wv\)/.test(ua) ? "dentro de una app"
    : null;

  return [sistema, navegador, app].filter(Boolean).join(" · ");
}

/** `contexto`: datos del momento de la falla ("conexión: 3g | avance: 40%"). */
export async function logClientError(
  mensaje: string,
  digest?: string,
  ruta?: string,
  url?: string,
  contexto?: string
) {
  // Es un endpoint público: los tipos de TypeScript no frenan a quien lo llame a mano.
  const texto = (v: unknown) => (typeof v === "string" && v ? v : undefined);
  const msg = texto(mensaje) ?? "Error desconocido";
  const dig = texto(digest);
  const rut = texto(ruta);
  const ctx = texto(contexto)?.slice(0, 400);

  const ua = (await headers()).get("user-agent") ?? "";

  await registrarError({
    mensaje: `[CLIENT] ${msg}`,
    clave: `client:${rut ?? "unknown"}:${dig ?? msg.slice(0, 40)}`,
    detalle: [
      dig && `digest: ${dig}`,
      rut && `ruta: ${rut}`,
      ua && `navegador: ${describirNavegador(ua)}`,
      ctx,
    ].filter(Boolean).join(" | "),
    url: texto(url),
  });
}
