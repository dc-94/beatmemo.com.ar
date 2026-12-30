// src/components/shared/SellosAccesibilidad.tsx
// Datos prácticos del local. Van una sola vez, en la franja del pie.
import { WheatOff, Dog, Bike, Landmark, Leaf } from "lucide-react";

const SELLOS = [
  { Icon: Dog, label: "Pet Friendly" },
  { Icon: Bike, label: "Bike Friendly" },
  { Icon: WheatOff, label: "Opciones libres de gluten" },
  { Icon: Leaf, label: "Opciones vegetarianas" },
  { Icon: Landmark, label: "Espacio Cultural" },
] as const;

export default function SellosAccesibilidad() {
  return (
    <section className="w-full border-y border-brand-white-300/10 py-4" aria-label="Características del local">
      <ul className="max-w-5xl mx-auto px-4 flex flex-wrap justify-center items-center gap-x-8 gap-y-3 sm:gap-x-12">
        {SELLOS.map(({ Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-xs sm:text-sm font-sans tracking-wide text-brand-white-300">
            <Icon size={16} className="shrink-0 text-brand-gold/80" strokeWidth={1.8} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
