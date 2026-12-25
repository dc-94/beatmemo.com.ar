// src/components/menu/PdfViewer.tsx
"use client";

import { useEffect, useRef, useState, useCallback, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, RotateCw, MessageCircle, FileText } from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import { logClientError } from "@/actions/log-client-error";

interface Props {
  /** URL pública del PDF en Storage. Ya trae nombre versionado por subida
   *  (archivo-<timestamp>.pdf): cambia si y solo si se reemplazó el PDF. */
  url: string;
  version?: number;
  /** Número de Configuración. Sin él, whatsappLink usa el de config.ts. */
  whatsapp?: string;
}

interface Falla {
  titulo: string;
  ayuda: string;
  /** El problema es el visor, no la red: abrir el PDF suelto sí puede andar. */
  ofrecerPdf: boolean;
}

// ── TIEMPOS ─────────────────────────────────────────────────────────────────
// Se corta por INACTIVIDAD, no por tiempo total: una descarga lenta que avanza
// no se interrumpe nunca. Cada dato que llega reinicia el reloj.
const ESPERA_INICIAL_MS = 30_000; // hasta el primer dato (incluye bajar el visor)
const ESPERA_ENTRE_DATOS_MS = 15_000;
// Pausa antes de cada reintento automático. Dos valores = dos reintentos.
const PAUSAS_REINTENTO_MS = [1_000, 3_000];
// A partir de acá se ofrece WhatsApp sin dejar de cargar.
const AVISO_LENTO_MS = 8_000;
// Tope de la prueba de conexión que se hace DESPUÉS de una falla.
const PRUEBA_MS = 5_000;

// ── SWIPE ───────────────────────────────────────────────────────────────────
const SWIPE_MIN_PX = 60;
// El borde de la pantalla es del sistema (gesto "volver" de iOS y Android).
const SWIPE_BORDE_PX = 24;

const ES_INCOMPATIBLE = /is not a function|is not defined|can't find variable|is not a constructor|undefined is not/i;
const ES_DE_RED = /timeout|failed to fetch|load failed|network|aborted|chunk|module script|server response \((0|5\d\d)\)/i;

const mensajeDe = (e: unknown) => (e instanceof Error && e.message ? e.message : "desconocido");
const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function registrar(mensaje: string, contexto?: string) {
  const enviar = () => logClientError(mensaje, undefined, "menu/pdf-viewer", window.location.href, contexto);
  enviar().catch(() => {
    // Sin internet tampoco sale el registro: se manda cuando vuelve la conexión.
    window.addEventListener("online", () => { enviar().catch(() => {}); }, { once: true });
  });
}

/** ¿Responde? Solo prueba si se llega al servidor, no baja el archivo. */
async function responde(destino: string): Promise<boolean> {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), PRUEBA_MS);
  try {
    await fetch(destino, { method: "HEAD", mode: "no-cors", cache: "no-store", signal: corte.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(reloj);
  }
}

/** Separa "el cliente no tiene internet" de "no se llega a Supabase". */
async function diagnosticarRed(urlPdf: string): Promise<string> {
  const [sitio, archivos] = await Promise.all([responde("/pdf.worker.min.mjs"), responde(urlPdf)]);
  if (sitio && archivos) return "corte momentáneo, después respondía todo";
  if (sitio) return "Beatmemo responde, Supabase no";
  if (archivos) return "Supabase responde, Beatmemo no";
  return "sin internet";
}

/** Chrome y Android lo informan; Safari e iPhone no. */
function describirConexion(): string {
  const c = (navigator as Navigator & {
    connection?: { type?: string; effectiveType?: string; downlink?: number };
  }).connection;
  if (!c) return "no informada";
  return [c.type, c.effectiveType && `calidad ${c.effectiveType}`, c.downlink && `${c.downlink} Mbps`]
    .filter(Boolean).join(", ") || "no informada";
}

function explicarFalla(mensaje: string): Falla {
  if (ES_INCOMPATIBLE.test(mensaje)) {
    return {
      titulo: "Este navegador no puede mostrar la carta.",
      ayuda: "Abrí el PDF directo o pedinos la carta por WhatsApp.",
      ofrecerPdf: true,
    };
  }
  return {
    titulo: /timeout/.test(mensaje) ? "La carta está tardando demasiado." : "No pudimos cargar la carta.",
    ayuda: "Puede ser la conexión. Probá de nuevo o pedinos la carta por WhatsApp.",
    ofrecerPdf: false,
  };
}

const FALLA_DIBUJO: Falla = {
  titulo: "No pudimos mostrar la carta en este dispositivo.",
  ayuda: "Probá de nuevo, abrí el PDF directo o pedinos la carta por WhatsApp.",
  ofrecerPdf: true,
};

/** Promise.withResolvers es ES2024 (Chrome 119+, Safari 17.4+) y pdf.js lo usa. */
function asegurarWithResolvers() {
  const P = Promise as unknown as { withResolvers?: unknown };
  if (typeof P.withResolvers === "function") return;
  P.withResolvers = function withResolvers<T>() {
    let resolve!: (v: T | PromiseLike<T>) => void;
    let reject!: (motivo?: unknown) => void;
    const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
  };
}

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

export default function PdfViewer({ url, whatsapp }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  // Qué hay dibujado: evita repetir el dibujo y perder el scroll del cliente.
  const dibujadoRef = useRef({ pagina: 0, ancho: 0 });
  const toqueRef = useRef<{ x: number; y: number } | null>(null);

  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [falla, setFalla] = useState<Falla | null>(null);
  const [progress, setProgress] = useState(0); // 0-100
  const [lento, setLento] = useState(false);
  const [paginaEnBlanco, setPaginaEnBlanco] = useState(false);
  const [retryKey, setRetryKey] = useState(0); // cambia → re-dispara la carga

  const linkWhatsapp = whatsappLink(WA_MESSAGES.cartaNoCarga, whatsapp);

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
    if (availableWidth === 0) return; // el ResizeObserver dibuja cuando aparezca

    const cambioDePagina = dibujadoRef.current.pagina !== 0 && dibujadoRef.current.pagina !== num;
    dibujadoRef.current = { pagina: num, ancho: availableWidth };

    let page;
    try {
      page = await pdfDoc.getPage(num);
    } catch (err) {
      if (pdfDocRef.current !== pdfDoc) return; // el documento se destruyó
      setFalla(FALLA_DIBUJO);
      registrar(`render: ${mensajeDe(err)}`);
      return;
    }

    const unscaled = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: availableWidth / unscaled.width });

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
      if (!ctx) {
        setFalla(FALLA_DIBUJO);
        registrar("render: sin contexto 2d");
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const task = page.render({
        canvas: null, // pdf.js lo pide en null cuando se le pasa el contexto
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
          // Solo al pasar de página: si giró el teléfono, no le movemos la lectura.
          if (cambioDePagina) {
            if (scroller.scrollHeight > scroller.clientHeight + 1) scroller.scrollTop = 0;
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }
          // Adelanta la próxima página; si falla, se maneja cuando la pidan.
          if (num < pdfDoc.numPages) pdfDoc.getPage(num + 1).catch(() => {});
          return;
        }
        // Quedó en blanco → sigue el próximo intento (dpr=1).
      } catch (err) {
        if (renderTaskRef.current === task) renderTaskRef.current = null;
        if (err instanceof Error && err.name === "RenderingCancelledException") return; // lo superó otro render
        console.error("[PdfViewer] render:", err);
        if (intento === MAX - 1) {
          setFalla(FALLA_DIBUJO);
          registrar(`render: ${mensajeDe(err)}`);
          return;
        }
        // seguir al próximo intento
      }
    }

    // Seguía en blanco. Avisamos ABAJO y sin tapar los controles: puede ser una
    // página realmente vacía, y el cliente tiene que poder pasar a la siguiente.
    setPaginaEnBlanco(true);
    registrar("render-en-blanco");
  }, []);

  /** Encola un render. La cola serializa: sin esto, dos renders pisan el canvas. */
  const renderPage = useCallback(
    (num: number) => {
      renderTaskRef.current?.cancel();
      queueRef.current = queueRef.current.catch(() => {}).then(() => doRender(num));
      return queueRef.current;
    },
    [doRender]
  );

  /** Carga del documento. NO renderiza acá: el render tiene una sola puerta. */
  useEffect(() => {
    let cancelado = false;
    const actual: { tarea: PDFDocumentLoadingTask | null } = { tarea: null };
    let reloj: ReturnType<typeof setTimeout> | undefined;

    // Para el registro: qué estaba pasando si la carga falla.
    const inicio = Date.now();
    const descarga = { bajado: 0, total: 0 };
    let enSegundoPlano = document.hidden;
    const alCambiarVisibilidad = () => { if (document.hidden) enSegundoPlano = true; };
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    const describirCarga = (intentos: number) => {
      const mb = (b: number) => (b / 1024 / 1024).toFixed(2);
      return [
        `intentos: ${intentos}`,
        `tiempo: ${Math.round((Date.now() - inicio) / 1000)} s`,
        `bajado: ${mb(descarga.bajado)}${descarga.total ? ` de ${mb(descarga.total)}` : ""} MB`,
        `conexión: ${describirConexion()}`,
        enSegundoPlano && "el cliente salió de la página mientras cargaba",
      ].filter(Boolean).join(" | ");
    };

    /** Un intento completo. Rechaza si pasa demasiado tiempo sin recibir nada. */
    const intentar = () =>
      new Promise<PDFDocumentProxy>((resolve, reject) => {
        let vencido = false; // un intento abandonado no puede tocar al siguiente
        const vigilar = (ms: number, motivo: string) => {
          clearTimeout(reloj);
          reloj = setTimeout(() => {
            vencido = true;
            reject(new Error(`timeout: ${motivo}`));
          }, ms);
        };
        vigilar(ESPERA_INICIAL_MS, "no llegó ningún dato");

        (async () => {
          asegurarWithResolvers();
          // Build legacy: trae polyfills (toHex, URL.parse…) para iOS viejo y navegadores in-app de IG/FB/WhatsApp.
          const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
          if (cancelado || vencido) return;
          pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

          const tarea = pdfjs.getDocument({
            url,
            disableRange: true,
            disableStream: true,
            disableAutoFetch: true,
            // WebKit/iOS y WebViews viejos fallan al decodificar imágenes con
            // OffscreenCanvas → canvas en blanco. Lo desactivamos.
            isOffscreenCanvasSupported: false,
          });
          actual.tarea = tarea;

          // Progreso real: un "45%" le dice al cliente que algo pasa, y a
          // nosotros que la descarga sigue viva.
          tarea.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
            if (cancelado || vencido) return;
            vigilar(ESPERA_ENTRE_DATOS_MS, "la descarga se frenó");
            descarga.bajado = loaded;
            descarga.total = total;
            if (total > 0) setProgress(Math.min(100, Math.round((loaded / total) * 100)));
          };

          resolve(await tarea.promise);
        })().catch(reject);
      }).finally(() => clearTimeout(reloj));

    const avisoLento = setTimeout(() => setLento(true), AVISO_LENTO_MS);

    (async () => {
      setLoading(true);
      setFalla(null);
      setLento(false);
      setPaginaEnBlanco(false);
      setPageNum(1);
      dibujadoRef.current = { pagina: 0, ancho: 0 };

      for (let intento = 0; ; intento++) {
        setProgress(0);
        descarga.bajado = 0;
        try {
          const doc = await intentar();
          if (cancelado) return;
          pdfDocRef.current = doc;
          setNumPages(doc.numPages);
          break;
        } catch (err) {
          if (cancelado) return;
          actual.tarea?.destroy().catch(() => {});
          actual.tarea = null;

          const mensaje = mensajeDe(err);
          const reintentable = ES_DE_RED.test(mensaje) && !ES_INCOMPATIBLE.test(mensaje);
          if (reintentable && intento < PAUSAS_REINTENTO_MS.length) {
            await esperar(PAUSAS_REINTENTO_MS[intento]);
            if (cancelado) return;
            continue;
          }

          // Se registra UNA vez, cuando ya no quedan reintentos.
          console.error("[PdfViewer] load:", err);
          setFalla(explicarFalla(mensaje));
          const contexto = describirCarga(intento + 1);
          if (reintentable) {
            // Sin await: el cliente ya ve el cartel mientras se hace la prueba.
            diagnosticarRed(url).then((red) => registrar(`load: ${mensaje}`, `${contexto} | prueba: ${red}`));
          } else {
            registrar(`load: ${mensaje}`, contexto);
          }
          break;
        }
      }
      clearTimeout(avisoLento);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      setLoading(false);
    })();

    return () => {
      cancelado = true;
      clearTimeout(reloj);
      clearTimeout(avisoLento);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      renderTaskRef.current?.cancel();
      pdfDocRef.current = null;
      // Esperar a que la cola drene antes de destruir: evita
      // "Worker was destroyed" si hay un render a mitad de camino.
      const aDestruir = actual.tarea;
      queueRef.current.catch(() => {}).then(() => aDestruir?.destroy().catch(() => {}));
    };
  }, [url, retryKey]);

  /** Dibuja al terminar de cargar y al cambiar de página. */
  useEffect(() => {
    if (loading || falla) return;
    renderPage(pageNum);
  }, [pageNum, loading, falla, renderPage]);

  /** Redibuja SOLO si cambió el ancho (rotación, ventana). El observer también
   *  avisa al empezar y cuando cambia el alto: ahí no hay nada que redibujar. */
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (!pdfDocRef.current || scroller.clientWidth === dibujadoRef.current.ancho) return;
        renderPage(pageNum);
      }, 200);
    });
    observer.observe(scroller);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, [pageNum, renderPage]);

  const irA = (n: number) => {
    const destino = Math.min(numPages, Math.max(1, n));
    if (destino === pageNum) return;
    setPaginaEnBlanco(false);
    setPageNum(destino);
  };
  const retry = () => setRetryKey((k) => k + 1);

  // Swipe horizontal = mismo efecto que las flechas. Solo decide al soltar y si
  // el gesto es claramente horizontal, así no pisa el scroll del PDF.
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    const enBorde = t.clientX < SWIPE_BORDE_PX || t.clientX > window.innerWidth - SWIPE_BORDE_PX;
    const conZoom = (window.visualViewport?.scale ?? 1) > 1.01; // ahí arrastrar es mover la página
    toqueRef.current = e.touches.length === 1 && !enBorde && !conZoom ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const inicio = toqueRef.current;
    toqueRef.current = null;
    if (!inicio || loading || falla) return;
    const dx = e.changedTouches[0].clientX - inicio.x;
    const dy = e.changedTouches[0].clientY - inicio.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    irA(dx < 0 ? pageNum + 1 : pageNum - 1); // izquierda → siguiente
  };
  const onTouchCancel = () => { toqueRef.current = null; };

  return (
    <div className="flex flex-col">
      <div
        ref={scrollRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        className="relative w-full h-[70vh] overflow-y-auto overflow-x-hidden md:h-auto md:min-h-[50vh] md:overflow-visible bg-neutral-100 rounded-sm"
      >
        {/* CARGANDO — con progreso real, no un spinner mudo */}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
            <div className="w-40 h-[3px] bg-[#D1CCC0] overflow-hidden rounded-full">
              <div
                className="h-full bg-[#A68966] transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-[#5C5852] tabular-nums">
              {progress > 0 ? `Cargando ${progress}%` : "Cargando la carta"}
            </span>
            {lento && (
              <p className="text-[#5C5852] text-xs mt-2">
                La conexión está lenta, seguimos cargando.{" "}
                <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold underline underline-offset-2">
                  Pedila por WhatsApp
                </a>
              </p>
            )}
          </div>
        )}

        {/* ERROR — honesto y con salida real. Nunca un spinner eterno ni blanco mudo. */}
        {falla && (
          <div role="alert" className="absolute inset-0 z-10 bg-neutral-100 flex flex-col items-center justify-center gap-5 px-8 text-center">
            <div className="space-y-2">
              <p className="font-serif text-lg text-[#2C2924]">{falla.titulo}</p>
              <p className="text-[#5C5852] text-xs max-w-xs">{falla.ayuda}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {falla.ofrecerPdf && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#2C2924] text-[#FAF7F2] px-5 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-[#4A453D] transition-colors"
                >
                  <FileText size={13} /> Abrir el PDF
                </a>
              )}
              <button
                onClick={retry}
                className={`flex items-center justify-center gap-2 px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  falla.ofrecerPdf
                    ? "border border-[#2C2924] text-[#2C2924] hover:bg-[#2C2924] hover:text-[#FAF7F2]"
                    : "bg-[#2C2924] text-[#FAF7F2] hover:bg-[#4A453D]"
                }`}
              >
                <RotateCw size={13} /> Reintentar
              </button>
              <a
                href={linkWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-[#A68966] text-[#A68966] px-5 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-[#A68966] hover:text-white transition-colors"
              >
                <MessageCircle size={13} /> Pedirla por WhatsApp
              </a>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          role="img"
          aria-label={numPages > 0 ? `Carta, página ${pageNum} de ${numPages}` : "Carta"}
          className="block mx-auto"
        />
      </div>

      {/* PÁGINA EN BLANCO — aviso que no tapa los controles */}
      {paginaEnBlanco && !falla && !loading && (
        <p role="status" className="pt-3 text-center text-xs text-[#5C5852]">
          ¿No ves esta página?{" "}
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold underline underline-offset-2">
            Abrí el PDF
          </a>{" "}
          o{" "}
          <a href={linkWhatsapp} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold underline underline-offset-2">
            pedila por WhatsApp
          </a>
        </p>
      )}

      {/* CONTROLES — fuera del área scrolleable, siempre accesibles */}
      {numPages > 1 && !falla && !loading && (
        <div className="flex items-center justify-center gap-6 py-4">
          <button
            onClick={() => irA(pageNum - 1)}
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
            onClick={() => irA(pageNum + 1)}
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
