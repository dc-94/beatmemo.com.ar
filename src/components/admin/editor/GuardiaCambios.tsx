"use client";
// src/components/admin/editor/GuardiaCambios.tsx
// Evita perder un borrador sin publicar. Cubre las 3 salidas posibles:
//   1) cambiar de sección/pestaña en /contenido  → pedir(accion)
//   2) cualquier link interno (sidebar, BottomNav) → captura de clics
//   3) cerrar o recargar la pestaña               → beforeunload
// Next (App Router) no trae una API para frenar una navegación: por eso
// interceptamos el clic en fase de captura, ANTES de que lo procese <Link>.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

interface EditorActivo {
  sucio: boolean;
  nombre: string;
  /** true si quedó publicado (para poder seguir con la acción pendiente). */
  publicar: () => Promise<boolean>;
}

interface Guardia {
  registrar: (e: EditorActivo | null) => void;
  /** Ejecuta la acción ya, o pregunta primero si hay cambios sin publicar. */
  pedir: (accion: () => void) => void;
}

const Ctx = createContext<Guardia | null>(null);

export function GuardiaCambiosProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const editor = useRef<EditorActivo | null>(null);
  const [pendiente, setPendiente] = useState<{ accion: () => void; nombre: string } | null>(null);
  const [publicando, setPublicando] = useState(false);

  const registrar = useCallback((e: EditorActivo | null) => {
    editor.current = e;
  }, []);

  const pedir = useCallback((accion: () => void) => {
    const e = editor.current;
    if (e?.sucio) setPendiente({ accion, nombre: e.nombre });
    else accion();
  }, []);

  // 2) Links internos + 3) cerrar pestaña.
  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      if (!editor.current?.sucio) return;
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = (ev.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return; // no abandona esta página
      const destino = new URL(a.href, window.location.href);
      if (destino.origin !== window.location.origin) return; // externo: lo cubre beforeunload
      if (destino.pathname === window.location.pathname && destino.search === window.location.search) return;
      ev.preventDefault();
      ev.stopPropagation();
      const ruta = destino.pathname + destino.search + destino.hash;
      setPendiente({ accion: () => router.push(ruta), nombre: editor.current.nombre });
    };
    const onBeforeUnload = (ev: BeforeUnloadEvent) => {
      if (editor.current?.sucio) ev.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [router]);

  // Escape = seguir editando (la opción segura).
  useEffect(() => {
    if (!pendiente) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !publicando && setPendiente(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pendiente, publicando]);

  const descartarYSeguir = () => {
    if (!pendiente) return;
    editor.current = null; // el editor se desmonta con la acción; no volver a preguntar
    pendiente.accion();
    setPendiente(null);
  };

  const publicarYSeguir = async () => {
    if (!pendiente || !editor.current) return;
    setPublicando(true);
    try {
      const ok = await editor.current.publicar();
      if (ok) {
        editor.current = null;
        pendiente.accion();
        setPendiente(null);
      }
      // Si falló, el modal queda abierto: el toast del editor ya dijo por qué.
    } finally {
      setPublicando(false);
    }
  };

  return (
    <Ctx.Provider value={{ registrar, pedir }}>
      {children}
      {pendiente && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={publicando ? undefined : () => setPendiente(null)} />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="guardia-titulo"
            aria-describedby="guardia-texto"
            className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="p-6 flex items-start gap-3">
              <span className="flex-none mt-0.5 w-9 h-9 rounded-full bg-amber-500/15 text-amber-400 grid place-items-center">
                <AlertTriangle size={18} aria-hidden="true" />
              </span>
              <div>
                <h3 id="guardia-titulo" className="text-lg font-bold text-white">Tenés cambios sin publicar</h3>
                <p id="guardia-texto" className="mt-1.5 text-sm text-neutral-400 leading-relaxed">
                  En <strong className="text-neutral-200">{pendiente.nombre}</strong>. Si seguís sin publicar, se pierden.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 px-6 py-4 border-t border-neutral-800 bg-neutral-900">
              <button
                type="button"
                autoFocus
                onClick={() => setPendiente(null)}
                disabled={publicando}
                className="px-4 py-2 text-sm font-medium text-neutral-300 hover:text-white transition-colors disabled:opacity-50"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={descartarYSeguir}
                disabled={publicando}
                className="px-4 py-2 text-sm font-semibold rounded border border-red-900 text-red-300 hover:bg-red-950 transition-colors disabled:opacity-50"
              >
                Descartar y seguir
              </button>
              <button
                type="button"
                onClick={publicarYSeguir}
                disabled={publicando}
                className="px-4 py-2 text-sm font-bold rounded bg-white text-black hover:bg-neutral-200 transition-colors disabled:opacity-60"
              >
                {publicando ? "Publicando…" : "Publicar y seguir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useGuardia(): Guardia {
  const g = useContext(Ctx);
  // Fuera del provider no hay nada que cuidar: ejecuta directo.
  return g ?? { registrar: () => {}, pedir: (accion) => accion() };
}

/** Lo llama EditorShell en cada render: la guardia siempre ve el estado actual. */
export function useRegistrarEditor(e: EditorActivo) {
  const { registrar } = useGuardia();
  useEffect(() => {
    registrar(e);
  });
  useEffect(() => () => registrar(null), [registrar]);
}
