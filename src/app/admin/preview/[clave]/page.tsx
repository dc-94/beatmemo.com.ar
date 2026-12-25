// src/app/admin/preview/[clave]/page.tsx
// Espejo del sitio para el editor visual. Se sirve en vault./preview/<clave>
// (el proxy reescribe a /admin/preview/...). En el dominio público, /admin da 404.
// Fuera de (dashboard) a propósito: sin sidebar ni chrome del admin.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole } from "@/lib/auth-roles";
import { isPreviewClave, isPubSeccionClave } from "@/lib/preview/protocol";
import { getPubSeccionPreview } from "@/lib/preview/pub-seccion";
import { getHeroProps } from "@/components/home/HeroSection";
import { getPubHomeProps } from "@/components/home/Pub";
import { getMuseoEspacioProps } from "@/components/home/MuseoEspacioWrapper";
import { getSiteContent } from "@/lib/site-content";
import { getRooftop } from "@/lib/rooftop-publico";
import PreviewHost from "@/components/preview/PreviewHost";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ clave: string }> }) {
  const { clave } = await params;
  if (!isPreviewClave(clave)) notFound();

  // Database-First: sesión válida + rol admin leído de user_roles.
  // 404 (no 403) para no confirmar que la ruta existe.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) notFound();
  const { data: rol } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (!isAdminRole(rol?.role)) notFound();

  // Fondo de cada página, para que el espejo se vea como en el sitio.
  const FONDOS: Record<string, string> = {
    home_hero: "bg-brand-black-100",
    home_pub: "bg-[#F5F4F0]",
    home_museo: "bg-[#F5F1EA]",
    pub: "bg-[#FAF7F2]",
    rooftop: "bg-[#fafafa] text-[#141211] font-sans",
  };
  // Las secciones de /pub heredan el fondo y el color de texto de la página.
  const fondo = isPubSeccionClave(clave) ? "bg-[#FAF7F2] text-[#2C2924]" : FONDOS[clave] ?? "bg-brand-black-200";

  return (
    <main className={`min-h-screen ${fondo}`}>
      {clave === "home_hero" ? (
        <PreviewHost clave="home_hero" initial={await getHeroProps()} />
      ) : clave === "home_pub" ? (
        <PreviewHost clave="home_pub" initial={await getPubHomeProps()} />
      ) : clave === "home_museo" ? (
        <PreviewHost clave="home_museo" initial={await getMuseoEspacioProps()} />
      ) : clave === "rooftop" ? (
        <PreviewHost clave="rooftop" initial={await getRooftop()} />
      ) : isPubSeccionClave(clave) ? (
        <PreviewHost clave={clave} initial={await getPubSeccionPreview(clave)} />
      ) : (
        <PreviewHost clave={clave} initial={await getSiteContent(clave)} />
      )}
    </main>
  );
}
