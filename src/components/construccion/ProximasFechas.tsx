// src/components/construccion/ProximasFechas.tsx
// Las próximas fechas como lista tipográfica, para el aviso de "en construcción".
// Usa los mismos datos que el inicio normal (getUpcomingShows): nada se carga aparte.
import Link from "next/link";
import { getUpcomingShows, type PublicEvent } from "@/lib/shows-data";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import { esHoy, nombreEvento, textoEntrada } from "@/lib/evento-texto";
import { fechaEvento } from "@/utils/date";

const TZ = "America/Argentina/Buenos_Aires";
const CANTIDAD = 3;
/** Título de cada bloque de esta página: lo usa también la carta (EnConstruccion.tsx). */
export const TITULO_BLOQUE =
  "font-serif text-[1.75rem] sm:text-3xl lg:text-4xl leading-tight text-brand-white-100";
const LINK_ROJO =
  "toque inline-block font-sans font-bold text-brand-white-100 border-b-2 border-brand-red-100 pb-1 transition-colors duration-300 hover:border-brand-white-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold";

function Fecha({ show, whatsappNumero }: { show: PublicEvent; whatsappNumero: string }) {
  const momento = fechaEvento(show.fecha, show.hora);
  const parte = (o: Intl.DateTimeFormatOptions) => momento.toLocaleString("es-AR", { ...o, timeZone: TZ });
  const titulo = nombreEvento(show);
  const entrada = textoEntrada(show);

  return (
    <li className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 border-t border-brand-black-300 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-6 lg:py-6">
      <time dateTime={`${show.fecha}T${show.hora}-03:00`} className="font-sans text-sm text-brand-white-300">
        <span className="block font-serif text-3xl lg:text-4xl leading-none text-brand-white-100">
          {parte({ day: "numeric" })}
        </span>
        <span className="mt-2 block">
          {esHoy(show.fecha) ? (
            <strong className="text-brand-white-100">Hoy</strong>
          ) : (
            parte({ month: "short" })
          )}
        </span>
      </time>

      <div>
        <h3 className="font-serif text-xl lg:text-2xl leading-snug text-brand-white-100 text-pretty break-words">
          {titulo}
        </h3>
        <p className="mt-1.5 font-sans text-base text-brand-white-300 first-letter:uppercase">
          {parte({ weekday: "long" })} {parte({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" })} h, {entrada.toLowerCase()}
        </p>
      </div>

      <a
        href={whatsappLink(WA_MESSAGES.reservaShow(titulo, show.fecha), whatsappNumero)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Reservar para ${titulo} por WhatsApp`}
        className={`${LINK_ROJO} col-start-2 mt-4 justify-self-start text-base sm:col-start-3 sm:mt-0`}
      >
        Reservar
      </a>
    </li>
  );
}

export default async function ProximasFechas({ whatsappNumero }: { whatsappNumero: string }) {
  const { ok, data } = await getUpcomingShows(CANTIDAD);

  return (
    <section aria-labelledby="proximas-fechas">
      <h2 id="proximas-fechas" className={`${TITULO_BLOQUE} pb-4 lg:pb-6`}>
        Próximos shows
      </h2>

      {data.length > 0 ? (
        <ol className="border-b border-brand-black-300">
          {data.map((show) => (
            <Fecha key={show.id} show={show} whatsappNumero={whatsappNumero} />
          ))}
        </ol>
      ) : (
        <p className="border-y border-brand-black-300 py-6 font-sans text-base text-brand-white-200">
          {ok ? "Todavía no hay fechas publicadas." : "No pudimos cargar las fechas."}{" "}
          <a
            href={whatsappLink(WA_MESSAGES.consultaShows, whatsappNumero)}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-brand-white-100"
          >
            Consultanos por WhatsApp
          </a>
        </p>
      )}

      <Link href="/agenda" className={`${LINK_ROJO} mt-6 inline-block text-base`}>
        Ver agenda completa
      </Link>
    </section>
  );
}
