// src/components/home/MuseoEspacioWrapper.tsx
import { publicClient } from "@/lib/supabase/public";
import { getSiteContent } from "@/lib/site-content";
import { getSiteConfig } from "@/lib/site-config";
import type { ComponentProps } from "react";
import MuseoEspacioSection from "./MuseoEspacioSection";

// Props del bloque Museo del home (null si no hay fotos). La usa también el espejo.
export async function getMuseoEspacioProps(): Promise<ComponentProps<typeof MuseoEspacioSection> | null> {
  const [contenido, config] = await Promise.all([
    getSiteContent("home_museo"),  
    getSiteConfig(),
  ]);

  const { data: fotos } = await publicClient
    .from("espacio_galeria")
    .select("id, imagen_url, titulo, epigrafe, es_museo")
    .eq("is_deleted", false)
    .eq("visible", true)
    .eq("mostrar_home", true)
    .order("orden", { ascending: true }).order("id");

  if (!fotos || fotos.length === 0) return null;

  return { contenido, fotos, museoVisitas: config.museo_visitas };
}

export default async function MuseoEspacioWrapper() {
  const props = await getMuseoEspacioProps();
  return props ? <MuseoEspacioSection {...props} /> : null;
}