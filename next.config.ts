// next.config.ts
import type { NextConfig } from "next";
// Dominios externos que el sitio realmente usa. Si agregás un servicio nuevo,
// esta lista es el primer lugar donde mirar cuando algo "no carga".
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const isDev = process.env.NODE_ENV === "development";
const COMPRESOR_URL = process.env.NEXT_PUBLIC_COMPRESOR_URL ?? "";

const csp = [
  // Base: todo lo no especificado abajo, solo del propio origen.
  `default-src 'self'`,

  // SCRIPTS. 'unsafe-inline' es necesario: Next inyecta scripts inline y sin
  // nonce no hay forma de autorizarlos (el nonce mataría el ISR).
  // 'unsafe-eval' SOLO en dev: lo pide React Refresh / HMR.
   `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""} https://www.googletagmanager.com https://assets.calendly.com`,

   `connect-src 'self' ${SUPABASE_URL} wss://${SUPABASE_URL.replace("https://", "")} https://api.cloudinary.com https://res.cloudinary.com https://www.google-analytics.com https://region1.google-analytics.com https://calendly.com`,

  `frame-src 'self' https://accounts.google.com https://calendly.com https://assets.calendly.com ${COMPRESOR_URL}`,
  
    // ESTILOS. Tailwind y styled-jsx inyectan <style> inline.
  `style-src 'self' 'unsafe-inline'`,

  // IMÁGENES. data: y blob: los usa next/image y el render de PDF a canvas.
  `img-src 'self' data: blob: https://res.cloudinary.com ${SUPABASE_URL} https://www.google-analytics.com`,
  // FUENTES. next/font las auto-hospeda, así que 'self' alcanza.
  `font-src 'self' data:`,


  // AUDIO/VIDEO. 'self' + Supabase Storage (para la audioguía cuando migre).
  // blob: → el admin lee la duración del MP3 desde el archivo LOCAL antes de subirlo
  // (cero descargas). Solo scripts del propio origen pueden crear blob: URLs.
  `media-src 'self' blob: ${SUPABASE_URL}`,

  // WORKERS. PDF.js corre en un web worker desde blob:.
  `worker-src 'self' blob:`,

  // Sin plugins ni <object>. No los usás y son vector de ataque.
  `object-src 'none'`,

  // Impide que un script inyectado cambie la <base> y redirija rutas relativas.
  `base-uri 'self'`,

  // Los formularios solo pueden postear al propio sitio o al login de Google.
  `form-action 'self' https://accounts.google.com`,

  // Equivalente moderno de X-Frame-Options. Los dos conviven sin problema.
  `frame-ancestors 'self'`,
]
  .filter(Boolean)
  .join("; ");


const securityHeaders = [
  
  { key: "Content-Security-Policy", value: csp },

  // Impide que el sitio (sobre todo el vault) se cargue en un <iframe> ajeno.
  // Sin esto, alguien puede embeber el login y capturar clicks (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },

  // El navegador respeta el Content-Type declarado y no "adivina" el tipo.
  // Evita que un archivo subido se interprete como script.
  { key: "X-Content-Type-Options", value: "nosniff" },

  // No filtrar la URL completa a sitios externos. Con query params sensibles
  // (tokens de auth en el callback) esto importa.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },

  // Denegar APIs del navegador que el sitio no usa. Si un script inyectado
  // intenta pedir la cámara o el micrófono, el navegador lo bloquea de plano.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },

  // HSTS: obliga a usar HTTPS. OJO — solo tiene efecto sobre HTTPS, así
  // que en local (http://localhost) es inofensivo. Se activa de verdad cuando
  // Vercel emita los certificados el día del deploy.
  // Sin includeSubDomains a propósito: el panel de Ferozo y el webmail viven en
  // subdominios que no son de Vercel, y el navegador los bloquearía si su
  // certificado no es válido. qr., vault. y audioguia. ya mandan este encabezado
  // por su cuenta, así que siguen protegidos.
  // TEMPORAL por el cambio de dominio: 1 día en lugar de 2 años. Si hubiera que
  // volver al hosting anterior, que no tiene un certificado válido, los navegadores
  // que ya entraron no quedan bloqueados. Con el sitio estable una semana, volver a
  // "max-age=63072000".
  {
    key: "Strict-Transport-Security",
    value: "max-age=86400",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Aplica a todas las rutas.
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/djmbcrliu/**",
      },
    ],
  },
};

export default nextConfig;
