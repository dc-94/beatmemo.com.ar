// src/components/layout/Footer.tsx
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LEGAL, telefonoLegible, whatsappLink } from "@/lib/config";
import SellosAccesibilidad from "@/components/shared/SellosAccesibilidad";

const ENLACE = "flex min-h-11 w-fit items-center gap-2.5 md:min-h-0 transition-colors hover:text-[#E6C987]";

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg className="h-5 w-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

function Columna({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 font-serif text-xl text-[#E6C987]">{titulo}</h2>
      <div className="space-y-1 text-base md:space-y-3 text-brand-white-200">{children}</div>
    </section>
  );
}

export default function Footer({
  whatsappNumero,
  instagramUrl,
  facebookUrl,
  googleReviewUrl,
  horarios,
  rooftopUrl,
}: {
  whatsappNumero: string;
  instagramUrl: string;
  facebookUrl: string;
  googleReviewUrl: string;
  horarios: { dias: string; horario: string }[];
  rooftopUrl?: string;
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="overflow-hidden border-t border-brand-black-300 bg-brand-black-100 font-sans">
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-3 md:gap-10">
          <Columna titulo="Visitanos">
            <p>
              {LEGAL.direccion}, esquina Güemes
              <br />
              {LEGAL.ciudad}
            </p>
            {horarios.length > 0 && (
              <dl className="max-w-xs space-y-1 pt-2 md:pt-0">
                {horarios.map((h, i) => (
                  <div key={i} className="flex justify-between gap-4">
                    <dt>{h.dias}</dt>
                    <dd className="whitespace-nowrap text-brand-white-100">{h.horario}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Columna>

          <Columna titulo="Reservá tu mesa">
            <a
              href={whatsappLink("Hola! Quiero hacer una reserva.", whatsappNumero)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Reservar por WhatsApp al ${telefonoLegible(whatsappNumero)}`}
              className={`${ENLACE} text-2xl text-brand-white-100`}
            >
              <Icono>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
              </Icono>
              {telefonoLegible(whatsappNumero)}
            </a>
            <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer" className={ENLACE}>
              Dejanos una reseña en Google
            </a>
          </Columna>

          <Columna titulo="Seguinos">
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={ENLACE}>
              <Icono>
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </Icono>
              Instagram
            </a>
            <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className={ENLACE}>
              <Icono>
                <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
              </Icono>
              Facebook
            </a>
            {rooftopUrl && (
              <a
                href={rooftopUrl}
                target={rooftopUrl.startsWith("/") ? undefined : "_blank"}
                rel={rooftopUrl.startsWith("/") ? undefined : "noopener noreferrer"}
                className="flex min-h-11 w-fit items-center opacity-90 md:min-h-0 md:pt-3 transition-opacity hover:opacity-100"
                aria-label="Beatmemo Rooftop"
              >
                <span
                  className="block h-7 w-32 bg-brand-white-100"
                  style={{
                    WebkitMaskImage: "url('/brand/logo_ROOFTOP.svg')",
                    WebkitMaskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    WebkitMaskPosition: "left center",
                  }}
                />
              </a>
            )}
          </Columna>
        </div>

        <div className="mt-14 border-t border-brand-black-300 pt-6">
          <SellosAccesibilidad />
        </div>

        <div className="mt-8 flex flex-wrap gap-x-6 text-sm md:gap-y-2 text-brand-white-300">
          <Link href="/terminos" className="py-3 md:py-1 transition-colors hover:text-brand-white-100">Términos y condiciones</Link>
          <Link href="/privacidad" className="py-3 md:py-1 transition-colors hover:text-brand-white-100">Política de privacidad</Link>
          <a href={`mailto:${LEGAL.email}?subject=Trabajar%20en%20Beatmemo`} className="py-3 md:py-1 transition-colors hover:text-brand-white-100">
            Trabajá con nosotros
          </a>
        </div>
      </div>

      {/* La marca entera en cualquier pantalla: el tamaño sigue al ancho. */}
      <p aria-hidden="true" className="mt-10 select-none whitespace-nowrap text-center font-serif text-[14.5vw] leading-[0.85] tracking-tighter text-brand-gold">
        BEATMEMO
      </p>
    </footer>
  );
}
