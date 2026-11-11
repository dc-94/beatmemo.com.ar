"use server";

import { createHmac } from "node:crypto";
import { guardAction } from "@/lib/guard";

function b64url(input: string): string {
  return Buffer.from(input).toString("base64url");
}

export async function generarTokenCompresor(): Promise<{ success: boolean; token?: string; error?: string }> {
  const guard = await guardAction({ intent: "TOKEN_COMPRESOR", table: "menus" });
  if (!guard.ok) return { success: false, error: guard.response.error };

  const secret = process.env.COMPRESOR_SECRET;
  if (!secret) return { success: false, error: "El compresor no está configurado." };

  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({
    rol: guard.role,
    scope: "comprimir-carta",
    sub: guard.user.id,
    iat: now,
    exp: now + 300, // 5 minutos
  }));
  const data = `${header}.${payload}`;
  const sig = createHmac("sha256", secret).update(data).digest("base64url");
  return { success: true, token: `${data}.${sig}` };
}