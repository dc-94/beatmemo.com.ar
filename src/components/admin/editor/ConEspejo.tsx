// src/components/admin/editor/ConEspejo.tsx
// Formulario a la izquierda y vista en vivo fija a la derecha. En pantallas
// chicas la vista no entra: queda solo el formulario, con un aviso.
import type { ReactNode } from "react";
import { Monitor } from "lucide-react";

export default function ConEspejo({ espejo, children }: { espejo: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
      <div className="min-w-0 space-y-5">{children}</div>
      <div className="hidden lg:block lg:sticky lg:top-6">{espejo}</div>
      <p className="lg:hidden flex items-center gap-2 text-xs text-neutral-500">
        <Monitor size={14} aria-hidden="true" /> La vista previa en vivo se ve desde una computadora.
      </p>
    </div>
  );
}
