// src/components/shared/PaginaLegal.tsx
// Diseño compartido de /terminos y /privacidad: índice a la izquierda, texto a la
// derecha. Cada página aporta solo su contenido. Los números de cláusula salen del
// orden de la lista.
import type { ReactNode } from "react";
import Link from "next/link";

export interface SeccionLegal {
  /** Ancla: /privacidad#derechos */
  id: string;
  titulo: string;
  texto: ReactNode;
}

const FOCO = "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-oscuro";

/** Link dentro del texto. Los que salen del sitio se abren en otra pestaña.
 *  toque: para los que van solos en un renglón. */
export function LinkLegal({ href, children, toque = false }: { href: string; children: ReactNode; toque?: boolean }) {
  const cls = `${toque ? "toque " : ""}text-[#A3182B] underline underline-offset-4 decoration-1 hover:decoration-2 ${FOCO}`;
  return href.startsWith("/") ? (
    <Link href={href} className={cls}>{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  );
}

export default function PaginaLegal({
  titulo,
  resumen,
  actualizado,
  secciones,
  otra,
}: {
  titulo: string;
  /** Lo esencial en dos o tres frases. Es orientativo: vale lo que dicen las cláusulas. */
  resumen: ReactNode;
  actualizado: string;
  secciones: SeccionLegal[];
  /** La otra página legal, al pie. */
  otra: { href: string; texto: string };
}) {
  return (
    <article className="bg-[#FAF7F2] text-[#2C2924]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
        <header className="max-w-3xl">
          <h1 className="font-serif text-4xl leading-tight text-balance lg:text-6xl">{titulo}</h1>
          <div className="mt-6 text-lg leading-relaxed lg:text-xl">{resumen}</div>
          <p className="mt-4 text-sm text-[#5C5852]">Última actualización: {actualizado}</p>
        </header>

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-[15rem_minmax(0,42rem)] lg:gap-20">
          <nav aria-label="En esta página" className="border-y border-[#D1CCC0] py-5 lg:sticky lg:top-28 lg:self-start lg:border-y-0 lg:py-0">
            <ol className="lg:space-y-1">
              {secciones.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={`flex min-h-11 items-center text-[#5C5852] lg:min-h-0 lg:py-1 transition-colors hover:text-[#2C2924] ${FOCO}`}>
                    {i + 1}. {s.titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-12">
            {secciones.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="mb-4 font-serif text-2xl leading-snug">{i + 1}. {s.titulo}</h2>
                <div className="space-y-4 leading-relaxed [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-gold-oscuro">
                  {s.texto}
                </div>
              </section>
            ))}

            <p className="border-t border-[#D1CCC0] pt-6">
              <LinkLegal href={otra.href} toque>{otra.texto}</LinkLegal>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
