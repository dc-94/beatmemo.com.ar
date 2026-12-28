// src/components/admin/CompresorModal.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { generarTokenCompresor } from "@/actions/compresor";

const COMPRESOR_URL = process.env.NEXT_PUBLIC_COMPRESOR_URL ?? "";

export default function CompresorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  // Token fresco cada vez que se abre
  useEffect(() => {
    if (!open) { setToken(null); setError(null); setCargando(true); return; }
    let vivo = true;
    (async () => {
      const res = await generarTokenCompresor();
      if (!vivo) return;
      if (res.success && res.token) setToken(res.token);
      else setError(res.error ?? "No se pudo iniciar el compresor.");
    })();
    return () => { vivo = false; };
  }, [open]);

  // Entregar el token al iframe (responde al "ready" y también lo manda apenas lo tiene)
  useEffect(() => {
    if (!open || !token || !COMPRESOR_URL) return;
    const origin = new URL(COMPRESOR_URL).origin;
    const enviar = () => iframeRef.current?.contentWindow?.postMessage({ type: "compresor-token", token }, origin);
    enviar();
    const onMsg = (e: MessageEvent) => {
      if (e.origin === origin && e.data?.type === "compresor-ready") enviar();
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [open, token]);

  if (!open) return null;
  const origin = COMPRESOR_URL ? new URL(COMPRESOR_URL).origin : "";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg h-[560px] bg-neutral-950 border border-neutral-800 rounded-lg shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
          <h3 className="text-sm font-bold text-white">Comprimir carta PDF</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar el compresor" className="toque text-neutral-400 hover:text-white"><X size={18} /></button>
        </div>
        {error ? (
          <div className="flex-1 grid place-items-center p-6 text-center text-sm text-red-400">{error}</div>
        ) : !COMPRESOR_URL ? (
          <div className="flex-1 grid place-items-center p-6 text-center text-sm text-neutral-400">Falta configurar <code>NEXT_PUBLIC_COMPRESOR_URL</code>.</div>
        ) : (
          <div className="relative flex-1">
            {cargando && (
              <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-neutral-400">
                Abriendo el compresor… La primera vez puede tardar un minuto.
              </p>
            )}
            <iframe
              ref={iframeRef}
              src={COMPRESOR_URL}
              onLoad={() => { setCargando(false); if (token) iframeRef.current?.contentWindow?.postMessage({ type: "compresor-token", token }, origin); }}
              className="relative w-full h-full border-0"
              title="Compresor de carta PDF"
            />
          </div>
        )}
      </div>
    </div>
  );
}