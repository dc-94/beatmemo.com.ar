// src/components/construccion/CabeceraSimple.tsx
// Reemplaza al Navbar mientras el sitio está en construcción: el logo, que
// vuelve al inicio, y el Rooftop, que sigue abierto. Sin menú, porque el resto
// de las páginas está cerrado.
import Image from "next/image";
import Link from "next/link";

export default function CabeceraSimple() {
  return (
    <header className="w-full bg-brand-black-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Beatmemo, ir al inicio"
          className="rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          <Image
            src="/brand/logo_BLANCO.svg"
            alt="Beatmemo"
            width={180}
            height={32}
            priority
            className="h-6 md:h-8 w-auto hover:opacity-80 transition-opacity"
          />
        </Link>
        <Link
          href="/rooftop"
          className="inline-flex min-h-11 items-center border border-brand-white-100 px-4 font-sans text-base font-medium text-brand-white-100 transition-colors duration-300 hover:bg-brand-gold hover:text-brand-black-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black-100"
        >
          Ir a Rooftop
        </Link>
      </div>
    </header>
  );
}
