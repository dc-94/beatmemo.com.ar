// src/components/shared/Volanta.tsx
// La línea corta que va sobre un título, como en un diario: un horario, un lugar.
// Va en tamaño legible y sin mayúsculas. Usarla solo cuando agrega un dato: si
// repite lo que ya dice el título, sobra.
import type { ReactNode } from "react";

const COLOR = {
  oscuro: "text-gold-claro",
  // Dorado oscurecido: el de la marca no se lee sobre crema (contraste 2,3; el mínimo es 4,5).
  claro: "text-gold-oscuro",
} as const;

export default function Volanta({
  children,
  fondo = "oscuro",
  className = "",
}: {
  children: ReactNode;
  fondo?: keyof typeof COLOR;
  className?: string;
}) {
  if (!children) return null;
  return <p className={`mb-3 font-sans text-base lg:text-lg ${COLOR[fondo]} ${className}`}>{children}</p>;
}
