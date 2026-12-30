// src/components/pub/AtributoBadges.tsx
import { Leaf, Sprout, WheatOff, Sparkles, Star } from "lucide-react";

interface Props {
  item: {
    es_vegetariano?: boolean;
    es_vegano?: boolean;
    es_sin_tacc?: boolean;
    es_nuevo?: boolean;
    es_recomendado?: boolean;
  };
  max?: number;
  variant?: "light" | "dark";
  /** true = solo ícono siempre (para grillas muy chicas). Por defecto es responsive. */
  compact?: boolean;
  /** true = hasta el tamaño de computadora se leen en palabras ("Vegetariano · Nuevo"), sin íconos. */
  enPalabras?: boolean;
}

const BADGES = [
  { key: "es_vegano", label: "Vegano", Icon: Sprout },
  { key: "es_vegetariano", label: "Vegetariano", Icon: Leaf },
  { key: "es_sin_tacc", label: "Libre de gluten", Icon: WheatOff },
  { key: "es_nuevo", label: "Nuevo", Icon: Sparkles },
  { key: "es_recomendado", label: "Recomendado", Icon: Star },
] as const;

export default function AtributoBadges({ item, max, variant = "light", compact = false, enPalabras = false }: Props) {
  const activos = BADGES.filter((b) => item[b.key as keyof typeof item]);
  if (activos.length === 0) return null;

  const visibles = max ? activos.slice(0, max) : activos;
  const ocultos = activos.length - visibles.length;

  // Clases estáticas (Tailwind las compila). Nada de template con split().
  const estilo = variant === "dark"
    ? "text-gold-claro border-gold-claro/40"
    : "text-gold-oscuro border-gold-oscuro/40";
  const extra = variant === "dark" ? "text-gold-claro/70" : "text-gold-oscuro/70";

  const insignias = (
    <div className={`${enPalabras ? "hidden lg:flex" : "flex"} flex-wrap gap-1.5 mt-2`}>
      {visibles.map(({ key, label, Icon }) => (
        <span
          key={key}
          title={label}
          className={`inline-flex items-center gap-1 border ${estilo} text-sm p-1 sm:px-2 sm:py-0.5`}
        >
          <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
          {/* En el celular se ve solo el ícono; el texto queda para lectores de pantalla. */}
          <span className={compact ? "sr-only" : "sr-only sm:not-sr-only"}>{label}</span>
        </span>
      ))}
      {ocultos > 0 && (
        <span className={`inline-flex items-center text-sm ${extra} px-1.5 py-1`}>
          +{ocultos}
        </span>
      )}
    </div>
  );

  if (!enPalabras) return insignias;

  return (
    <>
      <p className="mt-1.5 font-sans text-base font-medium text-gold-oscuro lg:hidden">
        {activos.map((b) => b.label).join(" · ")}
      </p>
      {insignias}
    </>
  );
}
