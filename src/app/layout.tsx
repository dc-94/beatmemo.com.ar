// src/app/layout.tsx
import type { Metadata } from "next";
import Script from "next/script";
import { Barlow, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/config";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Sin canonical acá: lo heredarían todas las páginas. Cada una declara el suyo
  // con metadataPagina().
  title: {
    default: "Beatmemo | Museo y Pub Temático en Rosario",
    template: "%s | Beatmemo",
  },
  description: "El punto de encuentro de los fans de The Beatles en Rosario.",
    openGraph: {
    type: "website",
    siteName: "Beatmemo",
    locale: "es_AR",
    images: ["/og/default.jpg"],
  },
};

// Marca "splash ya visto" antes de la hidratación, sin cookies() en server.
const SPLASH_SCRIPT = `try{if(document.cookie.indexOf('loader_visto=true')>-1){document.documentElement.dataset.splash='seen'}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Las variables de las fuentes van en <html>, no en <body>: globals.css las lee
    // desde la raíz. En <body> no las encontraba y todo salía con la letra del sistema.
    <html
      lang="es"
      className={`${barlow.variable} ${libreBaskerville.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans bg-brand-black-100 text-brand-white-100 antialiased">
        <Script id="splash-seen" strategy="beforeInteractive">
          {SPLASH_SCRIPT}
        </Script>
        {children}
      </body>
    </html>
  );
}