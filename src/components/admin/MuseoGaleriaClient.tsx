"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import ConfirmDialog from "../ui/ConfirmDialog";
import CloudinaryWidget from "./CloudinaryWidget";
import { upsertFotoMuseo, deleteFotoMuseo, reorderMuseo } from "@/actions/museo-galeria";

export interface FotoMuseo {
  id: string;
  imagen_url: string;
  titulo: string;
  epoca: string;
  descripcion: string;
  alt_texto: string;
  orden: number;
  activo: boolean;
}

export default function MuseoGaleriaClient({ fotos: iniciales }: { fotos: FotoMuseo[] }) {
  const [fotos, setFotos] = useState<FotoMuseo[]>(iniciales);
  const [borrar, setBorrar] = useState<FotoMuseo | null>(null);
  const [borrando, setBorrando] = useState(false);

  useEffect(() => { setFotos(iniciales); }, [iniciales]);

  const fd = (f: FotoMuseo) => {
    const form = new FormData();
    form.set("id", f.id);
    form.set("imagen_url", f.imagen_url);
    form.set("titulo", f.titulo);
    form.set("epoca", f.epoca);
    form.set("descripcion", f.descripcion);
    form.set("alt_texto", f.alt_texto);
    form.set("orden", String(f.orden));
    form.set("activo", f.activo ? "true" : "false");
    return form;
  };

  const onUpload = async (url: string) => {
    const form = new FormData();
    form.set("imagen_url", url);
    form.set("orden", String(fotos.length));
    form.set("activo", "true");
    const res = await upsertFotoMuseo(form);
    if (res.success && res.newId) {
      setFotos((p) => [...p, { id: res.newId!, imagen_url: url, titulo: "", epoca: "", descripcion: "", alt_texto: "", orden: p.length, activo: true }]);
      toast.success("Foto agregada");
    } else toast.error(res.error ?? "No se pudo guardar");
  };

  const guardarCampo = async (f: FotoMuseo, campo: "titulo" | "epoca" | "descripcion", val: string) => {
    if ((f[campo] ?? "") === val) return;
    const nuevo = { ...f, [campo]: val };
    setFotos((p) => p.map((x) => (x.id === f.id ? nuevo : x)));
    const res = await upsertFotoMuseo(fd(nuevo));
    if (res.success) toast.success("Guardado");
    else { setFotos((p) => p.map((x) => (x.id === f.id ? f : x))); toast.error(res.error ?? "No se pudo guardar"); }
  };

  const toggle = async (f: FotoMuseo) => {
    const nuevo = { ...f, activo: !f.activo };
    setFotos((p) => p.map((x) => (x.id === f.id ? nuevo : x)));
    const res = await upsertFotoMuseo(fd(nuevo));
    if (!res.success) { setFotos((p) => p.map((x) => (x.id === f.id ? f : x))); toast.error(res.error ?? "No se pudo actualizar"); }
  };

  const mover = async (i: number, dir: -1 | 1) => {
    const j = i + dir; if (j < 0 || j >= fotos.length) return;
    const previo = fotos;
    const copia = [...fotos]; [copia[i], copia[j]] = [copia[j], copia[i]];
    const conOrden = copia.map((f, idx) => ({ ...f, orden: idx }));
    setFotos(conOrden);
    const res = await reorderMuseo(conOrden.map(({ id, orden }) => ({ id, orden })));
    if (!res.success) { setFotos(previo); toast.error(res.error ?? "No se pudo reordenar"); }
  };

  const confirmarBorrado = async () => {
    if (!borrar) return;
    setBorrando(true);
    const res = await deleteFotoMuseo(borrar.id);
    setBorrando(false);
    if (res.success) { setFotos((p) => p.filter((x) => x.id !== borrar.id)); toast.success("Foto eliminada"); setBorrar(null); }
    else toast.error(res.error ?? "No se pudo eliminar");
  };

  const inputCls = "w-full bg-neutral-950 border border-neutral-800 text-white p-2 rounded text-sm focus:border-brand-red outline-none";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-neutral-500 font-bold">Fotos del recorrido ({fotos.length})</p>
        <CloudinaryWidget folder="beatmemo/museo" label="Subir foto" onSuccess={onUpload} />
      </div>
      <p className="text-neutral-600 text-[11px]">El orden define la posición en el bento (alta / apiladas / panorámica se asignan solas por posición).</p>

      {fotos.length === 0 && <p className="text-neutral-600 text-sm">Sin fotos. Subí la primera.</p>}

      <ul className="space-y-2">
        {fotos.map((f, i) => (
          <li key={f.id} className="bg-neutral-900 border border-neutral-800 rounded p-3">
            <div className="flex items-start gap-3">
              {f.imagen_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.imagen_url} alt="" className="h-16 w-20 object-cover rounded shrink-0 grayscale" />
              ) : (
                <div className="h-16 w-20 shrink-0 rounded bg-neutral-950 border border-dashed border-neutral-700 grid place-items-center text-[9px] text-neutral-600 text-center px-1">Sin foto</div>
              )}

              <div className="flex-1 min-w-0 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input defaultValue={f.titulo} onBlur={(e) => guardarCampo(f, "titulo", e.target.value.trim())} placeholder="Título (ej. The Cavern)" className={inputCls} maxLength={60} />
                  <input defaultValue={f.epoca} onBlur={(e) => guardarCampo(f, "epoca", e.target.value.trim())} placeholder="Época (ej. 1961–1963)" className={inputCls} maxLength={40} />
                </div>
                <textarea defaultValue={f.descripcion} onBlur={(e) => guardarCampo(f, "descripcion", e.target.value.trim())} placeholder="Descripción (opcional)" rows={2} className={inputCls} maxLength={400} />
                <p className="text-neutral-600 text-[11px]">Posición #{i + 1}</p>
              </div>

              <div className="flex flex-col items-center gap-1 shrink-0">
                <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"><ArrowUp size={15} /></button>
                <button type="button" onClick={() => mover(i, 1)} disabled={i === fotos.length - 1} className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"><ArrowDown size={15} /></button>
                <button type="button" onClick={() => toggle(f)} className="p-1 text-neutral-400 hover:text-white" title={f.activo ? "Ocultar" : "Mostrar"}>
                  {f.activo ? <Eye size={15} /> : <EyeOff size={15} className="text-neutral-600" />}
                </button>
                <button type="button" onClick={() => setBorrar(f)} className="p-1 text-red-500 hover:text-red-400"><Trash2 size={15} /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={!!borrar} danger loading={borrando}
        title="Eliminar foto"
        message="La foto deja de mostrarse en el recorrido del museo."
        confirmLabel="Eliminar"
        onConfirm={confirmarBorrado}
        onCancel={() => { if (!borrando) setBorrar(null); }}
      />
    </div>
  );
}