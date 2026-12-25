// src/components/construccion/CabeceraSimple.tsx
// Reemplaza al Navbar mientras el sitio está en construcción: solo el logo, que
// vuelve al inicio. Sin menú, porque el resto de las páginas está cerrado.
import Image from "next/image";
import Link from "next/link";

export default function CabeceraSimple() {
  return (
    <header className="w-full bg-brand-black-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center">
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
      </div>
    </header>
  );
}
