// src/components/rooftop/MarcasCarrusel.tsx
// Logos de las marcas cargadas en el panel. Sin marcas, no aparece.
import type { MarcaRooftop } from "@/lib/rooftop-vista";

/** Con menos logos que esto no se llena el ancho: el carrusel dejaría huecos. */
const MIN_PARA_MOVER = 6;

export default function MarcasCarrusel({ marcas }: { marcas: MarcaRooftop[] }) {
  if (marcas.length === 0) return null;
  const mover = marcas.length >= MIN_PARA_MOVER;

  const logo = (m: MarcaRooftop, copia: boolean) => (
    <li key={`${m.id}${copia ? "-copia" : ""}`} aria-hidden={copia || undefined} className={`shrink-0 ${copia ? "rt-copia" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- logo chico, ancho libre */}
      <img src={m.logo_url} alt={copia ? "" : m.nombre} className="h-9 w-auto max-w-40 object-contain grayscale opacity-60 hover:opacity-100 transition-opacity" />
    </li>
  );

  return (
    <div className="mt-14 py-16">
      <style>{`
        @keyframes rtMarcas{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .rt-marcas{width:max-content;animation:rtMarcas 32s linear infinite}
        .rt-marcas>li{margin-right:3rem}
        .rt-marcas-wrap:hover .rt-marcas{animation-play-state:paused}
        @media(prefers-reduced-motion:reduce){
          .rt-marcas{animation:none;flex-wrap:wrap;justify-content:center;width:100%;row-gap:1.5rem}
          .rt-copia{display:none}
        }
      `}</style>
      <p className="text-[0.68rem] tracking-[0.26em] uppercase text-[#857d70] font-bold mb-5">Ya trabajaron con nosotros</p>
      {mover ? (
        <div
          className="rt-marcas-wrap overflow-hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to right,transparent,#000 8%,#000 92%,transparent)",
            maskImage: "linear-gradient(to right,transparent,#000 8%,#000 92%,transparent)",
          }}
        >
          <ul className="rt-marcas flex items-center">
            {marcas.map((m) => logo(m, false))}
            {marcas.map((m) => logo(m, true))}
          </ul>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">{marcas.map((m) => logo(m, false))}</ul>
      )}
    </div>
  );
}
