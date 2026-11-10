// Lectura pública (publicClient → ISR). Sección núcleo: ante error, fallback
// con contenido para que el museo nunca se vea roto.
import { publicClient } from "@/lib/supabase/public";

export interface MuseoFoto {
  id: string;
  imagen_url: string;
  titulo: string;
  epoca: string;
  descripcion: string;
  alt_texto: string;
}

export const MUSEO_GALERIA_FALLBACK: MuseoFoto[] = [
  { id: "f1", imagen_url: "", titulo: "La posguerra",       epoca: "Liverpool · 1945–1956",      descripcion: "Ciudad portuaria entre escombros; el rock and roll llega por los muelles.", alt_texto: "" },
  { id: "f2", imagen_url: "", titulo: "The Casbah",         epoca: "West Derby · 1959–1961",     descripcion: "El sótano del Casbah Coffee Club: los primeros acordes.",                   alt_texto: "" },
  { id: "f3", imagen_url: "", titulo: "Hamburgo",           epoca: "Reeperbahn · 1960–1962",     descripcion: "Noches de ocho horas sobre el escenario. El crisol donde se forjaron.",     alt_texto: "" },
  { id: "f4", imagen_url: "", titulo: "The Cavern",         epoca: "Matthew Street · 1961–1963", descripcion: "292 shows. Allí Brian Epstein los descubrió.",                              alt_texto: "" },
  { id: "f5", imagen_url: "", titulo: "La Beatlemanía",     epoca: "El mundo · 1963–1966",       descripcion: "Gritos, giras y récords imposibles.",                                       alt_texto: "" },
  { id: "f6", imagen_url: "", titulo: "La era del estudio", epoca: "Abbey Road · 1966–1968",     descripcion: "Dejan los escenarios. Llega Sgt. Pepper's y la psicodelia.",                 alt_texto: "" },
  { id: "f7", imagen_url: "", titulo: "India",              epoca: "Rishikesh · 1968",           descripcion: "Del retiro de meditación nació parte del White Album.",                     alt_texto: "" },
  { id: "f8", imagen_url: "", titulo: "La azotea",          epoca: "Savile Row · 1969",          descripcion: "El último concierto, sobre los techos de Londres.",                         alt_texto: "" },
];

export async function getMuseoGaleria(): Promise<MuseoFoto[]> {
  try {
    const { data, error } = await publicClient
      .from("museo_galeria")
      .select("id, imagen_url, titulo, epoca, descripcion, alt_texto, orden")
      .eq("activo", true)
      .eq("is_deleted", false)
      .order("orden", { ascending: true });

    if (error || !data || data.length === 0) return MUSEO_GALERIA_FALLBACK;

    return data.map((f) => ({
      id: f.id,
      imagen_url: f.imagen_url ?? "",
      titulo: f.titulo ?? "",
      epoca: f.epoca ?? "",
      descripcion: f.descripcion ?? "",
      alt_texto: f.alt_texto ?? "",
    }));
  } catch {
    return MUSEO_GALERIA_FALLBACK;
  }
}