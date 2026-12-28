// src/components/admin/CiclosManager.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Check, X } from "lucide-react";
import { upsertCiclo, deleteCiclo } from "@/actions/ciclos";
import { TIPOS_CICLO } from "@/lib/validations/ciclos";
import ConfirmDialog from "../ui/ConfirmDialog";

interface Ciclo { id: string; nombre: string; tipo: string; }

const TIPO_LABEL: Record<string, string> = {
  SHOW: "Show / Concierto",
  EVENTO_CULTURAL: "Evento Cultural",
};

interface Props {
  ciclos: Ciclo[];
  // El padre (ShowsClient) es el dueño del estado. El manager le avisa qué cambió.
  onCiclosChange: (ciclos: Ciclo[]) => void;
}

export default function CiclosManager({ ciclos, onCiclosChange }: Props) {
  const [editando, setEditando] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<string>("SHOW");

  const [guardando, setGuardando] = useState(false);
  const [aBorrar, setABorrar] = useState<Ciclo | null>(null);
  const [borrando, setBorrando] = useState(false);

  const abrirNuevo = () => { setEditando("new"); setNombre(""); setTipo("SHOW"); };
  const abrirEditar = (c: Ciclo) => { setEditando(c.id); setNombre(c.nombre); setTipo(c.tipo); };
  const cancelar = () => { setEditando(null); setNombre(""); };

  const guardar = async () => {
    if (!nombre.trim()) { toast.error("Poné un nombre"); return; }
    setGuardando(true);
    try {
      const fd = new FormData();
      fd.set("nombre", nombre.trim());
      fd.set("tipo", tipo);
      const esNuevo = editando === "new";
      if (!esNuevo && editando) fd.set("id", editando);

      const res = await upsertCiclo(fd);
      if (res.success) {
        toast.success(esNuevo ? "Ciclo creado" : "Ciclo actualizado");
        // Actualizamos el estado del padre según lo que pasó.
        if (esNuevo && res.newId) {
          onCiclosChange([...ciclos, { id: res.newId, nombre: nombre.trim(), tipo }]);
        } else if (!esNuevo && editando) {
          onCiclosChange(ciclos.map((c) => c.id === editando ? { ...c, nombre: nombre.trim(), tipo } : c));
        }
        cancelar();
      } else {
        toast.error(res.error || "No se pudo guardar");
      }
    } catch (e) {
      console.error("[CiclosManager]", e);
      toast.error("Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrado = async () => {
    if (!aBorrar) return;
    setBorrando(true);
    try {
      const res = await deleteCiclo(aBorrar.id);
      if (res.success) {
        toast.success("Ciclo eliminado");
        onCiclosChange(ciclos.filter((x) => x.id !== aBorrar.id));
        setABorrar(null);
      } else {
        toast.error(res.error || "No se pudo eliminar");
      }
    } catch (e) {
      console.error("[CiclosManager delete]", e);
      toast.error("Error de conexión.");
    } finally {
      setBorrando(false);
    }
  };

  const porTipo = ciclos.reduce((acc, c) => {
    (acc[c.tipo] ??= []).push(c);
    return acc;
  }, {} as Record<string, Ciclo[]>);

  const inputCls = "bg-neutral-900 border border-neutral-800 text-white p-2 rounded text-sm focus:border-brand-red outline-none";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-neutral-400 text-xs">Los ciclos agrupan shows y eventos culturales por su tipo.</p>
        {editando === null && (
          <button type="button" onClick={abrirNuevo} className="toque flex items-center gap-1 text-brand-gold text-sm font-semibold hover:text-brand-gold/80 shrink-0">
            <Plus size={14} /> Nuevo ciclo
          </button>
        )}
      </div>

      {editando !== null && (
        <div className="flex flex-wrap gap-2 items-center p-3 bg-neutral-900 border border-brand-gold/30 rounded sm:flex-nowrap">
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre del ciclo" className={`${inputCls} w-full sm:w-auto sm:flex-1`} autoFocus />
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={inputCls}>
            {TIPOS_CICLO.map((t) => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
          </select>
          <button type="button" onClick={guardar} disabled={guardando} aria-label="Guardar ciclo" className="grid size-11 shrink-0 place-items-center text-green-500 hover:text-green-400 disabled:opacity-50"><Check size={18} /></button>
          <button type="button" onClick={cancelar} aria-label="Cancelar" className="grid size-11 shrink-0 place-items-center text-neutral-400 hover:text-white"><X size={18} /></button>
        </div>
      )}

      {Object.keys(porTipo).length === 0 && editando === null && (
        <p className="text-neutral-600 text-sm">No hay ciclos. Creá el primero.</p>
      )}
      {Object.entries(porTipo).map(([t, lista]) => (
        <div key={t}>
          <p className="text-neutral-500 text-xs uppercase tracking-wider mb-1.5">{TIPO_LABEL[t] ?? t}</p>
          <div className="space-y-1.5">
            {lista.map((c) => (
              <div key={c.id} className="flex min-h-11 items-center gap-2 pl-2.5 bg-neutral-900/50 border border-neutral-800 rounded group">
                <span className="flex-1 text-white text-sm">{c.nombre}</span>
                <button type="button" onClick={() => abrirEditar(c)} className="min-h-11 px-3 text-sm text-neutral-400 opacity-0 transition hover:text-white group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100">Editar</button>
                <button type="button" onClick={() => setABorrar(c)} aria-label={`Borrar ${c.nombre}`} className="grid size-11 place-items-center text-red-500/70 hover:text-red-500"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      ))}
            <ConfirmDialog
        open={!!aBorrar}
        danger
        loading={borrando}
        title="¿Eliminar este ciclo?"
        message={aBorrar ? `Se elimina el ciclo "${aBorrar.nombre}". Los eventos que lo usan quedan sin ciclo.` : ""}
        confirmLabel="Eliminar"
        onConfirm={confirmarBorrado}
        onCancel={() => setABorrar(null)}
      />
    </div>
  );
}