"use client";
// src/components/admin/editor/PreviewFrame.tsx
// Marco del espejo: iframe a /preview/<clave> (mismo origen, vault.) escalado
// para que entre en la columna, con selector Desktop / Móvil.
// Manda el borrador al espejo cada vez que cambia y cuando el espejo avisa "ready"
// (primera carga o recarga del iframe).
//
// Dos reglas para que nunca quede en "Cargando…" para siempre:
//   1) El iframe se crea recién cuando esta pantalla ya escucha. El espejo avisa
//      "ready" una sola vez: si avisara antes, ese aviso se perdería.
//   2) Recargar = crear un iframe nuevo (key), nunca location.reload(): si la
//      página del espejo todavía no llegó, reload() cancela esa carga y queda en blanco.
import { useEffect, useRef, useState } from "react";
import { Monitor, RotateCw, Smartphone } from "lucide-react";
import Button from "@/components/ui/Button";
import {
  PREVIEW_CHANNEL,
  isPreviewMessage,
  type HeroDraft,
  type PageHeroDraft,
  type ParentMessage,
  type PreviewClave,
  type RooftopDraft,
} from "@/lib/preview/protocol";

const DEVICES = {
  desktop: { w: 1280, h: 800, label: "Desktop", Icon: Monitor },
  movil: { w: 390, h: 780, label: "Móvil", Icon: Smartphone },
} as const;
type Device = keyof typeof DEVICES;

/** Si en este tiempo el espejo no avisó, se ofrece reintentar. */
const ESPERA_MS = 12_000;

type Draft = HeroDraft | PageHeroDraft | RooftopDraft;

interface Props {
  clave: PreviewClave;
  draft: Draft;
  /**
   * Datos publicados que el espejo lee del server (platos, fotos, whiskies).
   * Cuando llega otro valor (se guardó algo en un drawer), el iframe se recarga
   * y el handshake "ready" le vuelve a mandar el borrador: no se pierde nada.
   * null = todavía no llegaron. La primera llegada no recarga: el espejo ya
   * lee esos mismos datos por su cuenta.
   */
  recarga?: unknown;
}

export default function PreviewFrame({ clave, draft, recarga }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const draftRef = useRef(draft);
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [ancho, setAncho] = useState(0);
  // Queda en true una vez que la columna se vio: ocultarla (pestaña Platos) no
  // desmonta el espejo. En el celular nunca se ve, así que tampoco se descarga.
  const [montado, setMontado] = useState(false);
  const [intento, setIntento] = useState(0);
  const [demorado, setDemorado] = useState(false);

  const recargar = () => {
    setReady(false);
    setDemorado(false);
    setIntento((n) => n + 1);
  };

  const enviar = (d: Draft) => {
    // El par clave/draft lo garantiza quien usa el componente; el espejo lo revalida con Zod.
    const msg = { channel: PREVIEW_CHANNEL, type: "draft", clave, draft: d } as ParentMessage;
    iframeRef.current?.contentWindow?.postMessage(msg, window.location.origin); // nunca "*"
  };

  // Último borrador disponible para el handler de "ready" sin re-suscribirlo.
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  // Handshake: solo aceptamos "ready" de NUESTRO iframe y de nuestro origin.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== iframeRef.current?.contentWindow) return;
      if (!isPreviewMessage(e.data) || e.data.clave !== clave) return;
      setReady(true);
      setDemorado(false);
      enviar(draftRef.current);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  // Cada cambio del borrador viaja al espejo (postMessage es barato: sin debounce).
  useEffect(() => {
    if (ready) enviar(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, ready]);

  // Recarga del espejo cuando cambian los datos publicados (no en el primer render).
  const recargaRef = useRef(recarga);
  useEffect(() => {
    const anterior = recargaRef.current;
    if (anterior === recarga) return;
    recargaRef.current = recarga;
    if (anterior != null) recargar();
  }, [recarga]);

  // El espejo no avisó a tiempo: sesión vencida, error del servidor o red lenta.
  useEffect(() => {
    if (!montado || ready) return;
    const t = setTimeout(() => setDemorado(true), ESPERA_MS);
    return () => clearTimeout(t);
  }, [montado, ready, intento]);

  // Ancho real de la columna → escala del iframe.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      setAncho(width);
      if (width > 0) setMontado(true);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = DEVICES[device];
  const escala = ancho > 0 ? Math.min(1, ancho / w) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs text-neutral-500">
          <span className={`w-2 h-2 rounded-full ${ready ? "bg-green-500 animate-pulse" : "bg-neutral-600"}`} aria-hidden="true" />
          {ready ? "Vista previa en vivo" : demorado ? "La vista previa no cargó" : "Cargando vista previa…"}
        </p>
        <div className="flex rounded-lg border border-white/10 p-0.5" role="group" aria-label="Tamaño de la vista previa">
          {(Object.keys(DEVICES) as Device[]).map((d) => {
            const { label, Icon } = DEVICES[d];
            const activo = device === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                aria-pressed={activo}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors ${
                  activo ? "bg-white/10 text-white" : "text-neutral-500 hover:text-white"
                }`}
              >
                <Icon size={13} /> {label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={wrapRef} className="w-full">
        <div
          className="relative mx-auto overflow-hidden rounded-lg border border-white/10 bg-black"
          style={{ width: w * escala, height: h * escala }}
        >
          {montado && (
            <iframe
              key={intento}
              ref={iframeRef}
              src={`/preview/${clave}`}
              title="Vista previa del sitio"
              // Sin popups, formularios ni navegación del admin desde el espejo.
              sandbox="allow-scripts allow-same-origin"
              className="absolute top-0 left-0 border-0"
              style={{ width: w, height: h, transform: `scale(${escala})`, transformOrigin: "top left" }}
            />
          )}
          {demorado && (
            <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-neutral-950/95 p-6 text-center">
              <p className="max-w-sm text-sm leading-relaxed text-neutral-300">
                No se pudo mostrar la vista previa. Tus cambios siguen acá. Si al reintentar vuelve a pasar, publicá o copiá
                lo que escribiste y recargá la página.
              </p>
              <Button type="button" variant="secondary" size="sm" onClick={recargar}>
                <RotateCw size={14} aria-hidden="true" /> Reintentar
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
