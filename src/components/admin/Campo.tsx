"use client";
// src/components/admin/Campo.tsx
// Piezas comunes de los formularios del panel: etiqueta, ayuda y error unidos al
// campo. Tocar la etiqueta lleva al campo, y un lector de pantalla lee todo junto.
import { useId, type InputHTMLAttributes, type ReactNode } from "react";

export const inputCls =
  "w-full p-2.5 bg-neutral-950 border border-neutral-700 rounded text-sm text-white placeholder:text-neutral-500 focus:border-white outline-none aria-invalid:border-red-500/70 [color-scheme:dark]";

interface PropsControl {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

interface CampoProps {
  etiqueta: string;
  /** Agrega "(opcional)". Sin esto, el campo se entiende obligatorio. */
  opcional?: boolean;
  ayuda?: ReactNode;
  /** Mensaje de validación. Acepta el tipo suelto de react-hook-form. */
  error?: unknown;
  /** Recibe lo que hay que pasarle al input: <input {...p} {...register("x")} /> */
  children: (p: PropsControl) => ReactNode;
}

export default function Campo({ etiqueta, opcional = false, ayuda, error, children }: CampoProps) {
  const id = useId();
  const mensaje = typeof error === "string" && error ? error : null;
  const notas = [ayuda && `${id}-ayuda`, mensaje && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-neutral-300">
        {etiqueta}
        {opcional && <span className="text-neutral-400"> (opcional)</span>}
      </label>
      {children({ id, className: inputCls, "aria-invalid": !!mensaje, "aria-describedby": notas })}
      {ayuda && <p id={`${id}-ayuda`} className="mt-1 text-xs text-neutral-400">{ayuda}</p>}
      {mensaje && <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-400">{mensaje}</p>}
    </div>
  );
}

interface CasillaProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  ayuda?: string;
}

/** Casilla con su texto. Todo el renglón se puede tocar. */
export function Casilla({ etiqueta, ayuda, ...input }: CasillaProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm text-white">
      <input type="checkbox" {...input} className="mt-0.5 size-5 shrink-0 accent-brand-red" />
      <span>
        {etiqueta}
        {ayuda && <span className="block text-xs text-neutral-400">{ayuda}</span>}
      </span>
    </label>
  );
}

/** Pie del formulario: dice qué falta por su nombre, no solo cuántos campos. */
export function ResumenErrores({ errores, etiquetas }: { errores: object; etiquetas: Record<string, string> }) {
  const campos = Object.keys(errores);
  if (campos.length === 0) return null;
  return (
    <p role="alert" className="mb-3 text-sm text-amber-400">
      Revisá: {campos.map((c) => etiquetas[c] ?? c).join(", ")}.
    </p>
  );
}
