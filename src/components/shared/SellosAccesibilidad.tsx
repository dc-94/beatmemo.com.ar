// src/components/shared/SellosAccesibilidad.tsx
// Datos prácticos del local. Van una sola vez, en el pie.
import { WheatOff, Dog, Bike, Landmark, Leaf } from "lucide-react";

const SELLOS = [
  { Icon: Dog, label: "Pet friendly" },
  { Icon: Bike, label: "Bike friendly" },
  { Icon: WheatOff, label: "Opciones sin TACC" },
  { Icon: Leaf, label: "Opciones vegetarianas" },
  { Icon: Landmark, label: "Espacio cultural" },
] as const;

export default function SellosAccesibilidad() {
  return (
    <ul className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Características del local">
      {SELLOS.map(({ Icon, label }) => (
        <li key={label} className="flex items-center gap-2 font-sans text-base text-brand-white-200">
          <Icon size={18} className="shrink-0 text-brand-gold" strokeWidth={1.6} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
