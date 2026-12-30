// src/lib/structured-data.ts
// Ficha del bar y del Rooftop para Google (JSON-LD de schema.org).
import { LEGAL } from "@/lib/config";
import { leerTurnos, semanaDeHorarios, type FranjaHoraria } from "@/lib/horarios";
import type { SiteConfig } from "@/lib/site-config";

/** Mismo orden que semanaDeHorarios(): 0 es domingo. */
const DIAS_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Los horarios de Configuración, como los pide Google. Si una fila no se entiende
 * no se manda ninguno: es mejor que Google no los tenga a que muestre uno viejo.
 */
function horariosSchema(franjas: FranjaHoraria[]) {
  const semana = semanaDeHorarios(franjas);
  if (!semana) return undefined;
  const filas = [];
  for (const [i, { horario }] of semana.entries()) {
    if (!horario) continue; // ese día no abre
    const turnos = leerTurnos(horario);
    if (!turnos) return undefined;
    for (const { abre, cierra } of turnos) {
      filas.push({ "@type": "OpeningHoursSpecification", dayOfWeek: DIAS_SCHEMA[i], opens: abre, closes: cierra });
    }
  }
  return filas;
}

export function buildBeatmemoSchema(config: SiteConfig, siteUrl: string) {
  const sameAs = [config.instagram_url, config.facebook_url].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": ["BarOrPub", "TouristAttraction"],
    "@id": `${siteUrl}/#business`,
    name: "Beatmemo",
    description:
      "Pub y museo temático de The Beatles en Rosario. Cocina de autor, hamburguesas, pizzas, cócteles de autor y espacio cultural.",
    url: siteUrl,
    telephone: config.telefono_intl || undefined,
    servesCuisine: ["Pub food", "Hamburguesas", "Pizza", "Cócteles de autor", "Cocina libre de gluten (sin TACC)", "Vegetariana"],
    priceRange: "$$",
    acceptsReservations: "True",
    address: {
      "@type": "PostalAddress",
      streetAddress: LEGAL.direccion,
      addressLocality: "Rosario",
      addressRegion: "Santa Fe",
      addressCountry: "AR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -32.935105,
      longitude: -60.655938,
    },
    image: `${siteUrl}/og/home.jpg`,
    menu: `${siteUrl}/menu`,
    openingHoursSpecification: horariosSchema(config.horarios),
    sameAs: sameAs.length ? sameAs : undefined,
    amenityFeature: {
      "@type": "LocationFeatureSpecification",
      name: "Mesas al aire libre",
      value: true,
    },
  };
}

// Schema propio de la página del Rooftop (no hereda el schema de Beatmemo).
//  EventVenue + LocalBusiness: espacio de eventos.
export function buildRooftopSchema(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": ["EventVenue", "LocalBusiness"],
    "@id": `${siteUrl}/rooftop/#venue`,
    name: "Beatmemo Rooftop",
    description:
      "Espacio para eventos en la terraza de Beatmemo, Rosario: casamientos, cumpleaños de 15, eventos corporativos, catas y shows. Servicio llave en mano.",
    url: `${siteUrl}/rooftop`,
    telephone: "+543416530839",
    image: `${siteUrl}/og/home.jpg`,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: LEGAL.direccionRooftop,
      addressLocality: "Rosario",
      addressRegion: "Santa Fe",
      addressCountry: "AR",
    },
    geo: { "@type": "GeoCoordinates", latitude: -32.935105, longitude: -60.655938 },
    maximumAttendeeCapacity: 80,
    areaServed: { "@type": "City", name: "Rosario" },
    isPartOf: { "@id": `${siteUrl}/#business` },
    sameAs: ["https://instagram.com/rooftopbeatmemo"],
  };
}