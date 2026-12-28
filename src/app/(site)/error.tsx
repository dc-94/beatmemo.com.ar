// src/app/(site)/error.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { logClientError } from "@/actions/log-client-error";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error("[Error boundary /site]:", error);
    // Persiste en system_errors para que aparezca en /admin/errores.
    const ruta = typeof window !== "undefined" ? window.location.pathname : undefined;
    logClientError(error.message || "Error desconocido", error.digest, ruta);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 bg-brand-black-100">
      <h1 className="font-serif text-3xl lg:text-4xl text-brand-white-100 mb-3">
        Se nos desafinó una cuerda
      </h1>
      <p className="text-brand-white-300 max-w-sm mb-8 text-lg leading-relaxed">
        Tuvimos un problema al cargar esto. Probá de nuevo o volvé a la página anterior.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={reset}
          className="bg-brand-gold hover:bg-gold-claro text-black px-7 py-3 text-lg font-medium transition-colors"
        >
          Reintentar
        </button>
        {/* Vuelve a donde estaba, no a un destino fijo. */}
        <button
          onClick={() => router.back()}
          className="border border-brand-gold/50 text-brand-gold px-7 py-3 text-lg font-medium hover:border-brand-gold transition-colors"
        >
          Volver
        </button>
      </div>
    </div>
  );
}