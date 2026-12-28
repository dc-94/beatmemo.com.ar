// src/components/admin/LogsFilters.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Campo from "./Campo";
import { GRUPOS_ACCION } from "@/lib/acciones-log";

export default function LogsFilters({
  currentAction,
  currentEmail,
  currentDesde,
  currentHasta,
}: {
  currentAction: string;
  currentEmail: string;
  currentDesde: string;
  currentHasta: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [email, setEmail] = useState(currentEmail);

  // Espera a que se deje de escribir: no consulta la base por cada tecla.
  useEffect(() => {
    if (email === currentEmail) return;
    const t = setTimeout(() => updateParam("email", email), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page"); // cualquier filtro nuevo vuelve a la página 1
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border border-neutral-800 bg-neutral-900 p-4 lg:grid-cols-4">
      <div className="col-span-2 lg:col-span-1">
        <Campo etiqueta="Qué hizo">
          {(p) => (
            <select {...p} value={currentAction} onChange={(e) => updateParam("action", e.target.value)}>
              <option value="">Todo</option>
              {Object.entries(GRUPOS_ACCION).map(([grupo, acciones]) => (
                <optgroup key={grupo} label={grupo}>
                  {Object.entries(acciones).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
                </optgroup>
              ))}
            </select>
          )}
        </Campo>
      </div>
      <div className="col-span-2 lg:col-span-1">
        <Campo etiqueta="Quién">
          {(p) => <input {...p} type="search" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Parte del correo" />}
        </Campo>
      </div>
      <Campo etiqueta="Desde">
        {(p) => <input {...p} type="date" value={currentDesde} onChange={(e) => updateParam("desde", e.target.value)} />}
      </Campo>
      <Campo etiqueta="Hasta">
        {(p) => <input {...p} type="date" value={currentHasta} onChange={(e) => updateParam("hasta", e.target.value)} />}
      </Campo>
    </div>
  );
}
