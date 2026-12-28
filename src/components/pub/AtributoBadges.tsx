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
}

const BADGES = [
  { key: "es_vegano", label: "Vegano", Icon: Sprout },
  { key: "es_vegetariano", label: "Vegetariano", Icon: Leaf },
  { key: "es_sin_tacc", label: "Sin TACC", Icon: WheatOff },
  { key: "es_nuevo", label: "Nuevo", Icon: Sparkles },
  { key: "es_recomendado", label: "Recomendado", Icon: Star },
] as const;

export default function AtributoBadges({ item, max, variant = "light", compact = false }: Props) {
  const activos = BADGES.filter((b) => item[b.key as keyof typeof item]);
  if (activos.length === 0) return null;

  const visibles = max ? activos.slice(0, max) : activos;
  const ocultos = activos.length - visibles.length;

  // Clases estáticas (Tailwind las compila). Nada de template con split().
  const estilo = variant === "dark"
    ? "text-gold-claro border-gold-claro/40"
    : "text-gold-oscuro border-gold-oscuro/40";
  const extra = variant === "dark" ? "text-gold-claro/70" : "text-gold-oscuro/70";

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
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
}