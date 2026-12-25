"use client";
// src/components/admin/rooftop/CamposRooftop.tsx
// Dibuja los campos de una sección según rooftop-registro.ts.
import { useId } from "react";
import ImagenCampo from "../editor/ImagenCampo";
import FotosCampo from "./FotosCampo";
import type { Campo, Valor, Valores } from "@/lib/rooftop-registro";

interface Props {
  campos: readonly Campo[];
  valores: Valores;
  errores: Record<string, string>;
  accion: "publicar" | "guardar";
  onCambio: (nombre: string, valor: Valor) => void;
  elegir: (file: File) => string | null;
}

const inputCls =
  "w-full bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none aria-invalid:border-red-500/70";

export default function CamposRooftop({ campos, valores, errores, accion, onCambio, elegir }: Props) {
  const base = useId();

  return campos.map((c) => {
    const { nombre, etiqueta, ayuda, max, placeholder } = c;
    const id = `${base}-${nombre}`;
    const valor = valores[nombre];
    const error = errores[nombre] || undefined;
    const texto = typeof valor === "string" ? valor : "";

    if (c.tipo === "fotos") {
      return (
        <FotosCampo
          key={nombre}
          etiqueta={etiqueta}
          valor={Array.isArray(valor) ? valor : []}
          onCambio={(fotos) => onCambio(nombre, fotos)}
          elegir={elegir}
          ayuda={ayuda}
          error={error}
        />
      );
    }

    if (c.tipo === "imagen" || c.tipo === "logo") {
      return (
        <div key={nombre}>
          <ImagenCampo
            etiqueta={etiqueta}
            valor={texto}
            accion={accion}
            ajuste={c.tipo === "logo" ? "contain" : "cover"}
            error={error}
            onElegir={(file) => {
              const url = elegir(file);
              if (url) onCambio(nombre, url);
            }}
            onQuitar={() => onCambio(nombre, "")}
          />
          {ayuda && <p className="mt-1 text-xs text-neutral-500">{ayuda}</p>}
        </div>
      );
    }

    if (c.tipo === "casilla") {
      return (
        <label key={nombre} className="flex items-center gap-2 cursor-pointer text-white text-sm p-4 bg-neutral-950 border border-neutral-800 rounded">
          <input type="checkbox" checked={valor === true} onChange={(e) => onCambio(nombre, e.target.checked)} className="w-4 h-4 accent-brand-red" />
          {etiqueta}
        </label>
      );
    }

    const comunes = {
      id,
      value: texto,
      maxLength: max,
      placeholder,
      className: inputCls,
      "aria-invalid": !!error,
      "aria-describedby": error || ayuda ? `${id}-nota` : undefined,
    };
    return (
      <div key={nombre}>
        <label htmlFor={id} className="block text-sm text-neutral-400 mb-1">{etiqueta}</label>
        {c.tipo === "parrafo" ? (
          <textarea {...comunes} rows={3} onChange={(e) => onCambio(nombre, e.target.value)} />
        ) : (
          <input {...comunes} onChange={(e) => onCambio(nombre, e.target.value)} />
        )}
        {(error || ayuda) && (
          <p id={`${id}-nota`} role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-red-500" : "text-neutral-500"}`}>
            {error ?? ayuda}
          </p>
        )}
      </div>
    );
  });
}
