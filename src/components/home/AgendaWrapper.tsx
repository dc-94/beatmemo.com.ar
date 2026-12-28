// src/components/home/AgendaWrapper.tsx
import { getUpcomingShows } from "@/lib/shows-data";
import { getSiteConfig } from "@/lib/site-config";
import { esHoy } from "@/lib/evento-texto";
import AgendaPreview, { type EventoConHoy } from "./AgendaPreview";

export default async function AgendaWrapper() {
  const [result, config] = await Promise.all([getUpcomingShows(), getSiteConfig()]);

  if (!result.ok || result.data.length === 0) return null;

  // "Hoy" se calcula acá, en el servidor, para que el celular muestre lo mismo.
  const shows: EventoConHoy[] = result.data.map((s) => ({ ...s, esHoy: esHoy(s.fecha) }));

  return <AgendaPreview shows={shows} whatsappNumero={config.whatsapp_numero} />;
}
