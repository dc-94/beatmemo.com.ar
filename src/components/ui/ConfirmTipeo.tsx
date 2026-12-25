"use client";
// src/components/ui/ConfirmTipeo.tsx
// Confirmación escribiendo una palabra, para lo que no se puede hacer sin querer:
// dar acceso total, revocar a alguien, cerrar el sitio. Para borrar algo común
// alcanza con ConfirmDialog.
import { useEffect, useId, useState } from "react";

interface Props {
  titulo: string;
  mensaje: string;
  palabra: string;
  peligro?: boolean;
  cargando?: boolean;
  /** Cómo comparar lo escrito con la palabra. Por defecto no distingue mayúsculas. */
  normalizar?: (texto: string) => string;
  /** Recibe lo escrito, por si el servidor también lo revisa. */
  onConfirm: (escrito: string) => void;
  onCancel: () => void;
}

const sinMayusculas = (texto: string) => texto.trim().toLowerCase();

export default function ConfirmTipeo({
  titulo, mensaje, palabra, peligro = false, cargando = false, normalizar = sinMayusculas, onConfirm, onCancel,
}: Props) {
  const [txt, setTxt] = useState("");
  const id = useId();
  const ok = normalizar(txt) === normalizar(palabra) && !cargando;

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !cargando) onCancel();
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [cargando, onCancel]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={cargando ? undefined : onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        aria-describedby={`${id}-mensaje`}
        className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-lg p-6"
      >
        <h3 id={`${id}-titulo`} className="text-lg font-bold text-white">{titulo}</h3>
        <p id={`${id}-mensaje`} className="text-sm text-neutral-400 mt-2 leading-relaxed">{mensaje}</p>
        <label htmlFor={`${id}-palabra`} className="block text-sm text-neutral-400 mt-3">
          Escribí <span className="text-white font-mono break-all">{palabra}</span> para confirmar.
        </label>
        <input
          id={`${id}-palabra`}
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
          autoFocus
          autoComplete="off"
          onKeyDown={(e) => { if (e.key === "Enter" && ok) onConfirm(txt); }}
          className="w-full mt-3 bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-red-500"
        />
        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onCancel} disabled={cargando} className="px-4 py-2 text-sm text-neutral-300 hover:text-white transition-colors disabled:opacity-50">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(txt)}
            disabled={!ok}
            className={`px-4 py-2 text-sm font-bold rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${peligro ? "bg-red-600 hover:bg-red-500 text-white" : "bg-white text-black hover:bg-neutral-200"}`}
          >
            {cargando ? "Procesando…" : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
