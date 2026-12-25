// src/app/auth/signout/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Vuelve al login en el mismo dominio donde está el panel (vault.). Con la
  // dirección del sitio público terminaba en una página que ahí no existe.
  const host = request.headers.get("host") ?? request.nextUrl.host;
  return NextResponse.redirect(new URL("/admin/login", `${request.nextUrl.protocol}//${host}`), { status: 303 });
}
