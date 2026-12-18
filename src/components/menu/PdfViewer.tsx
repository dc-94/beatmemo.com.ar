// src/components/menu/PdfViewer.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCw, MessageCircle } from "lucide-react";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import { logClientError } from "@/actions/log-client-error";

interface Props {
  /** URL pública del PDF en Storage. Ya trae nombre versionado por subida
   *  (archivo-<timestamp>.pdf): cambia si y solo si se reemplazó el PDF. */
  url: string;
  version?: number;
}

// Si en 20s no cargó, algo anda mal. Un cliente sentado en la mesa no espera
// más que eso mirando un spinner mudo: se rinde y llama al mozo.
const TIMEOUT_MS = 20000;

/** True si el canvas quedó 100% blanco (render falló en silencio). */
function canvasEnBlanco(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): boolean {
  try {
    const { width, height } = canvas;
    if (!width || !height) return true;
    const data = ctx.getImageData(0, 0, width, height).data;
    // Paso de a 40 bytes (cada ~10 píxeles) para no recorrer todo el buffer.
    for (let i = 0; i < data.length; i += 40) {
      if (data[i] < 248 || data[i + 1] < 248 || data[i + 2] < 248) return false;
    }
    return true;
  } catch {
    // Si getImageData falla, no bloqueamos: asumimos que pintó.
    return false;
  }
}

export default function PdfViewer({ url }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<any>(null);
  const renderTaskRef = useRef<any>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0); // 0-100
  const [retryKey, setRetryKey] = useState(0); // cambia → re-dispara la carga

  // El nombre del archivo ya versiona cada reemplazo, así que la URL es la
  // fuente única de verdad: si el PDF no cambió, la URL no cambia → el cliente
  // usa su copia cacheada (1 año) sin re-descargar.
  const src = url;

  /** Dibujo real de una página. Nunca se llama directo: siempre vía la cola. */
  const doRender = useCallback(async (num: number) => {
    const pdfDoc = pdfDocRef.current;
    const canvas = canvasRef.current;
    const scroller = scrollRef.current;
    if (!pdfDoc || !canvas || !scroller) return;

    // Móvil: el ancho puede ser 0 en el primer frame (layout no listo).
    // Esperamos a que haya ancho en vez de abandonar en silencio (→ blanco).
    let availableWidth = scroller.clientWidth;
    for (let i = 0; availableWidth === 0 && i < 30; i++) {
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      if (pdfDocRef.current !== pdfDoc) return; // se destruyó mientras tanto
      availableWidth = scroller.clientWidth;
    }
    if (availableWidth === 0) return;

    let page;
    try {
      page = await pdfDoc.getPage(num);
    } catch {
      return; // el documento se destruyó mientras tanto
    }

    const unscaled = page.getViewport({ scale: 1 });
    const scale = availableWidth / unscaled.width;
    const viewport = page.getViewport({ scale });

    // Hasta 3 intentos. El primero al dpr real (capado a 2); los reintentos a
    // dpr=1, el camino más compatible en GPUs móviles flojas.
    const MAX = 3;
    for (let intento = 0; intento < MAX; intento++) {
      const dpr = intento === 0 ? Math.min(window.devicePixelRatio || 1, 2) : 1;

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      // willReadFrequently: empuja el canvas por CPU → evita blancos por bugs
      // de compositing en GPU de algunos móviles (iOS/WebKit, WebViews viejos).
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const task = page.render({
        canvasContext: ctx,
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });
      renderTaskRef.current = task;

      try {
        await task.promise;
        if (renderTaskRef.current === task) renderTaskRef.current = null;

        // ¿Pintó algo? Si quedó en blanco, reintentamos con menor dpr.
        if (!canvasEnBlanco(canvas, ctx)) {
          // Éxito.
          if (scroller.scrollHeight > scroller.clientHeight + 1) {
            scroller.scrollTop = 0;
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
          if (num < pdfDoc.numPages) pdfDoc.getPage(num + 1);
          return;
        }
        // Quedó en blanco → sigue el próximo intento (dpr=1).
      } catch (err: any) {
        if (renderTaskRef.current === task) renderTaskRef.current = null;
        if (err?.name === "RenderingCancelledException") return; // lo superó otro render
        console.error("[PdfViewer] render:", err);
        if (intento === MAX - 1) {
          // Falló de verdad: avisamos (no blanco mudo) y registramos con contador.
          setError("No pudimos mostrar la carta en este dispositivo.");
          logClientError(err?.message ? `render: ${err.message}` : "render: desconocido", undefined, "menu/pdf-viewer", window.location.href).catch(() => {});
          return;
        }
        // seguir al próximo intento
      }
    }

    // Agotamos los intentos y seguía en blanco.
    logClientError("render-en-blanco", undefined, "menu/pdf-viewer", window.location.href).catch(() => {});
  }, []);

  /** Encola un render. La cola serializa: sin esto, dos renders pisan el canvas. */
  const renderPage = useCallback(
    (num: number) => {
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* noop */ }
      }
      queueRef.current = queueRef.current.catch(() => {}).then(() => doRender(num));
      return queueRef.current;
    },
    [doRender]
  );

  /** Carga del documento. NO renderiza acá: el render tiene una sola puerta. */
  useEffect(() => {
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;
    let loadingTask: any = null;

    (async () => {
      setLoading(true);
      setError(null);
      setProgress(0);
      setPageNum(1);

      try {
        // Polyfill: Promise.withResolvers es ES2024 (Chrome 119+, Safari 17.4+).
        // pdf.js lo usa internamente y revienta en navegadores anteriores.
        if (typeof (Promise as any).withResolvers !== "function") {
          (Promise as any).withResolvers = function () {
            let resolve: any, reject: any;
            const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
            return { promise, resolve, reject };
          };
        }

        // Build legacy: trae polyfills (toHex, URL.parse…) para iOS viejo y navegadores in-app de IG/FB/WhatsApp.
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        loadingTask = pdfjs.getDocument({
          url: src,
          disableRange: true,
          disableStream: true,
          disableAutoFetch: true,
          // WebKit/iOS y WebViews viejos fallan al decodificar imágenes con
          // OffscreenCanvas → canvas en blanco. Lo desactivamos.
          isOffscreenCanvasSupported: false,
        });

        // Progreso real de descarga. Un "45%" le dice al cliente que algo pasa;
        // un spinner mudo lo deja sin saber si esperar o rendirse.
        loadingTask.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
          if (total > 0 && !cancelled) {
            setProgress(Math.min(100, Math.round((loaded / total) * 100)));
          }
        };

        // Red del bar + PDF pesado = puede colgarse. Nos rendimos con dignidad.
        timeoutId = setTimeout(() => {
          if (cancelled) return;
          try { loadingTask?.destroy(); } catch { /* noop */ }
          setError("La carta está tardando demasiado.");
          setLoading(false);
        }, TIMEOUT_MS);

        const doc = await loadingTask.promise;
        clearTimeout(timeoutId);
        if (cancelled) return;

        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setLoading(false);
      } catch (err: any) {
        clearTimeout(timeoutId!);
        if (cancelled) return;
        console.error("[PdfViewer] load:", err);
        setError("No pudimos cargar la carta.");
        setLoading(false);
        logClientError(err?.message ? `load: ${err.message}` : "load: desconocido", undefined, "menu/pdf-viewer", window.location.href).catch(() => {});
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId!);
      try { loadingTask?.destroy(); } catch { /* noop */ }
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* noop */ }
      }
      const doc = pdfDocRef.current;
      pdfDocRef.current = null;
      if (doc) {
        // Esperar a que la cola drene antes de destruir: evita
        // "Worker was destroyed" si hay un render a mitad de camino.
        queueRef.current.catch(() => {}).then(() => {
          try { doc.destroy(); } catch { /* noop */ }
        });
      }
    };
  }, [src, retryKey]);

  /** ÚNICA puerta de render: al terminar de cargar y al cambiar de página. */
  useEffect(() => {
    if (loading || error) return;
    renderPage(pageNum);
  }, [pageNum, loading, error, renderPage]);

  /** Re-render si cambia el ancho (rotación de pantalla, resize). */
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (pdfDocRef.current) renderPage(pageNum);
      }, 200);
    });
    observer.observe(scroller);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, [pageNum, renderPage]);

  const prev = () => setPageNum((n) => Math.max(1, n - 1));
  const next = () => setPageNum((n) => Math.min(numPages, n + 1));
    // Swipe horizontal = cambiar de página (mismo efecto que las flechas).
  // Solo actúa en touchEnd y solo si el gesto es claramente horizontal,
  // así NO pisa el scroll vertical del PDF.
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) { touchStartRef.current = null; return; } // ignora pinch/multitouch
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || numPages <= 1) return;
    if ((window.visualViewport?.scale ?? 1) > 1.01) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return; // no es swipe horizontal
    if (dx < 0) next(); else prev(); // izquierda → siguiente, derecha → anterior
  };
  const retry = () => setRetryKey((k) => k + 1);

  return (
    <div className="flex flex-col">
      <div
        ref={scrollRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative w-full h-[70vh] overflow-y-auto overflow-x-hidden md:h-auto md:min-h-[50vh] md:overflow-visible bg-neutral-100 rounded-sm"
      >
        {/* CARGANDO — con progreso real, no un spinner mudo */}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8">
            <div className="w-40 h-[3px] bg-[#D1CCC0] overflow-hidden rounded-full">
              <div
                className="h-full bg-[#A68966] transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-[#5C5852] tabular-nums">
              {progress > 0 ? `Cargando ${progress}%` : "Cargando la carta"}
            </span>
          </div>
        )}

        {/* ERROR — honesto y con salida real. Nunca un spinner eterno ni blanco mudo. */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-8 text-center">
            <div className="space-y-2">
              <p className="font-serif text-lg text-[#2C2924]">{error}</p>
              <p className="text-[#5C5852] text-xs max-w-xs">
                Puede ser la conexión. Probá de nuevo o pedinos la carta por WhatsApp.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={retry}
                className="flex items-center justify-center gap-2 bg-[#2C2924] text-[#FAF7F2] px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#4A453D] transition-colors"
              >
                <RotateCw size={13} /> Reintentar
              </button>
              <a href={whatsappLink(WA_MESSAGES.cartaNoCarga)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-[#A68966] text-[#A68966] px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#A68966] hover:text-white transition-colors"
              >
                <MessageCircle size={13} /> Pedirla por WhatsApp
              </a>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="block mx-auto" />
      </div>

      {/* CONTROLES — fuera del área scrolleable, siempre accesibles */}
      {numPages > 1 && !error && !loading && (
        <div className="flex items-center justify-center gap-6 py-4">
          <button
            onClick={prev}
            disabled={pageNum <= 1}
            aria-label="Página anterior"
            className="p-2 rounded-full border border-[#D1CCC0] text-[#5C5852] hover:bg-[#F2EDE5] disabled:opacity-30 disabled:hover:bg-transparent transition"
          >
            <ChevronLeft size={22} />
          </button>

          <span className="text-xs uppercase tracking-widest text-[#5C5852] tabular-nums">
            {pageNum} / {numPages}
          </span>

          <button
            onClick={next}
            disabled={pageNum >= numPages}
            aria-label="Página siguiente"
            className="p-2 rounded-full border border-[#D1CCC0] text-[#5C5852] hover:bg-[#F2EDE5] disabled:opacity-30 disabled:hover:bg-transparent transition"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  );
}