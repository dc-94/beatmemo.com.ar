"use client";
// src/components/admin/rooftop/ListaRooftop.tsx
// Lista de tipos de evento, servicios, fotos o marcas.
import { useState } from "react";
import { Plus } from "lucide-react";
import ListaOrdenable, { type Fila } from "../relacionados/ListaOrdenable";
import ItemRooftopDrawer from "./ItemRooftopDrawer";
import Button from "@/components/ui/Button";
import { ordenarRooftop } from "@/actions/rooftop";
import { MIN_FOTOS_ROOFTOP } from "@/lib/validations/rooftop";
import { formaFoto, type ItemRooftop, type ListaRooftop as Config, type TablaRooftop } from "@/lib/rooftop-registro";

const txt = (v: unknown) => (typeof v === "string" ? v : "");
const FORMAS = { apaisada: "Apaisada: ocupa el doble de ancho", vertical: "Vertical: ocupa el doble de alto", cuadrada: "Cuadrada: ocupa un lugar" };

const FILAS: Record<TablaRooftop, (i: ItemRooftop) => Fila> = {
  rooftop_tipos_evento: (i) => {
    const fotos = Array.isArray(i.imagenes) ? i.imagenes : [];
    return {
      titulo: <><strong>{i.titulo_strong}</strong><span className="font-light">{i.titulo_light}</span></>,
      nombre: `${txt(i.titulo_strong)}${txt(i.titulo_light)}`,
      detalle: `${fotos.length} fotos`,
      imagen: fotos[0] ?? "",
      aviso: fotos.length < MIN_FOTOS_ROOFTOP ? `Faltan fotos: mínimo ${MIN_FOTOS_ROOFTOP}` : undefined,
    };
  },
  rooftop_servicios: (i) => ({ titulo: i.texto, nombre: txt(i.texto), detalle: txt(i.detalle) }),
  rooftop_galeria: (i) => ({
    titulo: i.subtitulo || "Sin texto",
    nombre: txt(i.subtitulo) || "la foto",
    detalle: FORMAS[formaFoto(Number(i.ancho), Number(i.alto))],
    imagen: txt(i.imagen_url),
  }),
  rooftop_marcas: (i) => ({ titulo: i.nombre || "Sin nombre", nombre: txt(i.nombre) || "la marca", imagen: txt(i.logo_url), logo: true }),
};

interface Props {
  lista: Config;
  items: ItemRooftop[];
  onBorrador: (item: ItemRooftop | null) => void;
}

export default function ListaRooftop({ lista, items, onBorrador }: Props) {
  // undefined = panel cerrado; null = elemento nuevo.
  const [editando, setEditando] = useState<ItemRooftop | null | undefined>(undefined);
  const f = lista.genero === "f";

  return (
    <section aria-label={lista.plural} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">{items.length} {items.length === 1 ? lista.singular : lista.plural}</p>
        <Button size="sm" onClick={() => setEditando(null)}>
          <Plus size={16} aria-hidden="true" /> {f ? "Nueva" : "Nuevo"} {lista.singular}
        </Button>
      </div>
      {!items.some((i) => i.activo) && (
        <p className="rounded-sm border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">{lista.sinVisibles}</p>
      )}
      {lista.ayuda && <p className="text-xs text-neutral-500">{lista.ayuda}</p>}

      <ListaOrdenable
        items={items}
        vacio={`Todavía no hay ${lista.plural}.`}
        fila={FILAS[lista.tabla]}
        onAbrir={setEditando}
        onOrdenar={(ids) => ordenarRooftop(lista.tabla, ids)}
      />

      {editando !== undefined && (
        <ItemRooftopDrawer key={editando?.id ?? "nuevo"} lista={lista} item={editando} onCerrar={() => setEditando(undefined)} onBorrador={onBorrador} />
      )}
    </section>
  );
}
