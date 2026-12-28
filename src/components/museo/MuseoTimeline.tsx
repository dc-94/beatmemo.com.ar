// src/components/museo/MuseoTimeline.tsx
// Línea de tiempo del museo: el año grande a un lado, el texto al otro.
export interface Hito {
  anio: string;
  titulo: string;
  texto: string;
}

export default function MuseoTimeline({ hitos }: { hitos: Hito[] }) {
  return (
    <ol>
      {hitos.map((h) => (
        <li
          key={h.anio}
          className="grid gap-3 border-t border-brand-black-300 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-12 lg:py-12"
        >
          <p className="font-serif text-5xl leading-none text-gold-claro lg:text-7xl">{h.anio}</p>
          <div>
            <h3 className="font-serif text-2xl leading-snug text-brand-white-100 lg:text-3xl">{h.titulo}</h3>
            <p className="mt-3 max-w-[38rem] text-lg leading-relaxed text-brand-white-200">{h.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
