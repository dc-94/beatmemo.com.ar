"use client";
// src/components/admin/rooftop/TextosRooftop.tsx
// Textos y fotos fijas de una sección. No se ven en el sitio hasta "Publicar".
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import EditorMarco from "../editor/EditorMarco";
import CamposRooftop from "./CamposRooftop";
import { useFormularioRooftop } from "./useFormularioRooftop";
import { guardarTextosRooftop } from "@/actions/rooftop";
import { ESQUEMAS_TEXTOS } from "@/lib/validations/rooftop";
import type { SeccionRooftop, Valores } from "@/lib/rooftop-registro";

interface Props {
  nombre: string;
  textos: NonNullable<SeccionRooftop["textos"]>;
  iniciales: Valores;
  /** Avisa cada cambio, para la vista en vivo. */
  onBorrador: (valores: Valores) => void;
}

export default function TextosRooftop({ nombre, textos, iniciales, onBorrador }: Props) {
  const [publicado, setPublicado] = useState(iniciales);
  const { valores, errores, guardando, cambiar, elegir, guardar, reiniciar } = useFormularioRooftop(iniciales, ESQUEMAS_TEXTOS[textos.clave]);
  const sucio = useMemo(
    () => textos.campos.some(({ nombre: n }) => JSON.stringify(valores[n]) !== JSON.stringify(publicado[n])),
    [textos, valores, publicado]
  );

  useEffect(() => onBorrador(valores), [valores, onBorrador]);

  const publicar = async () => {
    const guardado = await guardar((datos) => guardarTextosRooftop(textos.clave, datos));
    if (!guardado) return false;
    setPublicado(guardado);
    reiniciar(guardado);
    toast.success(`${nombre}: publicado`);
    return true;
  };

  return (
    <EditorMarco nombre={nombre} sucio={sucio} guardando={guardando} onDescartar={() => reiniciar(publicado)} onPublicar={publicar}>
      <CamposRooftop campos={textos.campos} valores={valores} errores={errores} accion="publicar" onCambio={cambiar} elegir={elegir} />
    </EditorMarco>
  );
}
