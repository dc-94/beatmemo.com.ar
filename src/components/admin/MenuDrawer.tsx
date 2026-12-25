// src/components/admin/MenuDrawer.tsx
"use client";

import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { AlertTriangle, FileCheck, UploadCloud } from "lucide-react";
import { upsertMenu, deleteMenu } from "@/actions/menus";

import CompresorModal from "./CompresorModal";

import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import Button from "@/components/ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";

const MB = 1024 * 1024;
const MAX_MB = 20;
// Cada escaneo del QR descarga el archivo completo. El tope real (20 MB) no se
// muestra al elegir: invitaría a subir cartas pesadas.
const IDEAL = "1,5 MB";
const AVISO_MB = 3;

const enMB = (bytes: number) => `${(bytes / MB).toFixed(1)} MB`;

interface Revision {
  sirve: boolean;
  aviso?: string;
  /** El compresor lo arregla: se ofrece ahí mismo. */
  comprimible?: boolean;
}

/** Mira el archivo sin subir nada. */
async function revisarPdf(file: File): Promise<Revision> {
  if (file.size > MAX_MB * MB) {
    return { sirve: false, comprimible: true, aviso: `Este PDF pesa ${enMB(file.size)} y el máximo es ${MAX_MB} MB. Comprimilo y elegí el archivo nuevo.` };
  }
  const texto = new TextDecoder("latin1").decode(await file.arrayBuffer());
  // Por contenido y no por extensión: un .docx renombrado a .pdf no se abre.
  if (!texto.slice(0, 1024).includes("%PDF-")) return { sirve: false, aviso: "Ese archivo no es un PDF." };
  // pdf.js no muestra JPEG2000 y la carta sale "sin fotos".
  if (texto.includes("JPXDecode")) {
    return { sirve: false, comprimible: true, aviso: "Las fotos de este PDF están en JPEG2000 y no se verían en el celular. El compresor las convierte: pasalo por ahí y elegí el archivo nuevo." };
  }
  if (file.size > AVISO_MB * MB) {
    return { sirve: true, comprimible: true, aviso: `Pesa ${enMB(file.size)} y va a tardar en abrir en el celular. Lo ideal es menos de ${IDEAL}: comprimilo antes de guardar.` };
  }
  return { sirve: true };
}

/** Sube directo del navegador a Storage y devuelve la URL pública. */
async function subirPdf(file: File, tipo: string): Promise<string> {
  const bucket = createClient().storage.from("menus");
  // Nombre ÚNICO por versión: con cache de 1 año, re-subir al mismo nombre
  // podría dejar la carta vieja en el CDN. Un path nuevo nunca está cacheado.
  const path = `${tipo}-${Date.now()}.pdf`;
  const { error } = await bucket.upload(path, file, {
    upsert: false,
    contentType: "application/pdf",
    cacheControl: "31536000",
  });
  if (error) throw new Error(error.message);
  return bucket.getPublicUrl(path).data.publicUrl;
}

const nombreDeUrl = (url?: string) => decodeURIComponent(url?.split("/").pop()?.split("?")[0] ?? "");

interface Props {
  isOpen: boolean;
  onClose: () => void;
  menuToEdit?: any;
}

export default function MenuDrawer({ isOpen, onClose, menuToEdit }: Props) {
  const isEditing = !!menuToEdit;
  // Escape o un toque afuera no pueden cortar un guardado por la mitad.
  const ocupado = useRef(false);
  // Con el compresor abierto tampoco: se perdería lo que ya se cargó.
  const cerrar = useCallback(() => { if (!ocupado.current) onClose(); }, [onClose]);
  const drawerRef = useDrawerA11y(isOpen, cerrar);

  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState("");
  const [activo, setActivo] = useState(true);
  const [urlArchivo, setUrlArchivo] = useState("");
  // El PDF elegido queda acá y se sube recién al guardar: si se cancela, no queda
  // un archivo huérfano en Storage.
  const [archivo, setArchivo] = useState<File | null>(null);
  const [aviso, setAviso] = useState<string | null>(null); // con botón al compresor
  const [revisando, setRevisando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [compresorOpen, setCompresorOpen] = useState(false);

  useEffect(() => {
    setNombre(menuToEdit?.nombre ?? "");
    setTipo(menuToEdit?.tipo ?? "");
    setActivo(menuToEdit?.activo ?? true);
    setUrlArchivo(menuToEdit?.url_archivo ?? "");
    setArchivo(null);
    setAviso(null);
    setRevisando(false);
    setSubiendo(false);
    setSaving(false);
    setDeleting(false);
  }, [menuToEdit, isOpen]);

  if (!isOpen) return null;

  // El slug/tipo se deriva del nombre solo al crear; al editar es inmutable
  // (es el nombre del archivo en Storage y la clave UNIQUE).
  const handleNombreChange = (v: string) => {
    setNombre(v);
    if (!isEditing) {
      setTipo(slugify(v));
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setRevisando(true);
    try {
      const { sirve, aviso, comprimible } = await revisarPdf(file);
      if (sirve) setArchivo(file);
      if (sirve || comprimible) setAviso(aviso ?? null);
      else toast.error(aviso);
    } catch (err) {
      console.error("[MenuDrawer] leer PDF:", err);
      toast.error("No se pudo leer el archivo. Elegilo de nuevo.");
    } finally {
      setRevisando(false);
      input.value = ""; // permite volver a elegir el mismo archivo
    }
  };

  const abrirCompresor = () => { ocupado.current = true; setCompresorOpen(true); };
  const cerrarCompresor = () => { ocupado.current = false; setCompresorOpen(false); };

  const handleSave = async () => {
    if (nombre.trim().length < 2) { toast.error("Falta el nombre de la carta."); return; }
    if (!tipo) { toast.error("Falta el identificador."); return; }
    if (!archivo && !urlArchivo) { toast.error("Elegí el PDF antes de guardar."); return; }
    ocupado.current = true;
    setSaving(true);

    try {
      let url = urlArchivo;
      if (archivo) {
        setSubiendo(true);
        try {
          url = await subirPdf(archivo, tipo);
        } catch (err) {
          console.error("[MenuDrawer] subir PDF:", err);
          const muyPesado = err instanceof Error && /exceeded the maximum/i.test(err.message);
          toast.error(muyPesado
            ? "El almacenamiento rechazó el PDF por su tamaño. Comprimilo y probá de nuevo."
            : "No se pudo subir el PDF. No se guardó ningún cambio: revisá tu conexión y probá de nuevo.");
          return;
        } finally {
          setSubiendo(false);
        }
        // Ya está arriba: si falla lo que sigue, el reintento no lo sube otra vez.
        setUrlArchivo(url);
        setArchivo(null);
        setAviso(null);
      }

      const formData = new FormData();
      formData.append("nombre", nombre.trim());
      formData.append("tipo", tipo);
      formData.append("url_archivo", url);
      // Versión móvil aparte: en desuso (carta única). Se conserva la que haya.
      formData.append("url_archivo_movil", menuToEdit?.url_archivo_movil ?? "");
      formData.append("activo", String(activo));

      const res = await upsertMenu(formData, isEditing ? menuToEdit.id : undefined);
      if (res.success) {
        toast.success(isEditing ? "Carta actualizada" : "Carta creada");
        onClose();
      } else {
        toast.error(Object.values(res.fieldErrors ?? {})[0]?.[0] ?? res.error);
      }
    } catch (err) {
      console.error("[SAVE MENU]", err);
      toast.error("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
    } finally {
      ocupado.current = false;
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!menuToEdit?.id) return;
    setConfirmOpen(true);
  };
  const confirmDelete = async () => {
    if (!menuToEdit?.id) return;
    setDeleting(true);
    try {
      const res = await deleteMenu(menuToEdit.id);
      if (res.success) { toast.success("Carta eliminada"); setConfirmOpen(false); onClose(); }
      else { toast.error(res.error || "No se pudo eliminar"); }
    } catch (e) {
      console.error("[MenuDrawer] delete falló:", e);
      toast.error("No se pudo eliminar. Revisá tu conexión.");
    } finally { setDeleting(false); }
  };

  const busy = saving || deleting || revisando;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={cerrar} />
      <div ref={drawerRef} className="fixed inset-y-0 right-0 w-full max-w-lg bg-neutral-900 z-50 flex flex-col shadow-2xl">
        <div className="p-4 md:p-6 border-b border-neutral-800">
          <h2 className="text-xl font-bold text-white">
            {isEditing ? "Editar carta" : "Nueva carta"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* NOMBRE */}
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Nombre *</label>
            <input
              value={nombre}
              onChange={(e) => handleNombreChange(e.target.value)}
              placeholder="Carta Principal"
              className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none"
            />
          </div>

          {/* TIPO / SLUG */}
          <div>
            <label className="block text-sm text-neutral-400 mb-1">
              Identificador {isEditing && <span className="text-neutral-600">(no editable)</span>}
            </label>
            <input
              value={tipo}
              onChange={(e) => setTipo(e.target.value.normalize("NFD").toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              disabled={isEditing}
              placeholder="carta-principal"
              className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded text-white focus:border-brand-red outline-none disabled:opacity-50 disabled:cursor-not-allowed font-mono text-sm"
            />
            <p className="text-neutral-600 text-xs mt-1">Se usa en la URL del QR y como nombre del archivo.</p>
          </div>

          {/* UPLOAD — Carta en PDF (modelo único: misma carta para móvil y desktop) */}
          <div>
            <label className="block text-sm text-neutral-400 mb-2">
              Carta en PDF <span className="text-red-500">*</span>
            </label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-800 rounded-lg p-6 cursor-pointer hover:border-neutral-600 transition">
              {revisando ? (
                <span className="text-neutral-400 text-sm">Revisando el PDF…</span>
              ) : archivo ? (
                <>
                  <FileCheck className="text-amber-400" size={24} />
                  <span className="text-amber-400 text-sm break-all text-center px-2">{archivo.name} · {enMB(archivo.size)}</span>
                  <span className="text-neutral-500 text-xs">Se sube al guardar. Tocá para cambiarlo</span>
                </>
              ) : urlArchivo ? (
                <>
                  <FileCheck className="text-green-400" size={24} />
                  <span className="text-green-400 text-sm font-mono break-all text-center px-2">{nombreDeUrl(urlArchivo)}</span>
                  <span className="text-neutral-500 text-xs">Tocá para reemplazar</span>
                </>
              ) : (
                <>
                  <UploadCloud className="text-neutral-500" size={28} />
                  <span className="text-neutral-400 text-sm">Elegir la carta en PDF (ideal: menos de {IDEAL})</span>
                </>
              )}
              <input type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="hidden" disabled={busy} />
            </label>
          </div>
          {aviso ? (
            <div role="alert" className="flex items-start gap-3 bg-amber-950/30 border border-amber-900/50 rounded-lg p-3">
              <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-400" />
              <div className="space-y-3">
                <p className="text-sm text-amber-200 leading-relaxed">{aviso}</p>
                <button
                  type="button"
                  onClick={abrirCompresor}
                  className="min-h-11 px-4 rounded bg-[#C5A059] text-black text-sm font-bold hover:bg-[#E6C987] transition-colors"
                >
                  Comprimir el PDF
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={abrirCompresor}
              className="text-xs text-[#C5A059] hover:text-[#E6C987] underline underline-offset-2"
            >
              ¿La carta pesa mucho? Comprimí el PDF acá
            </button>
          )}

          {/* ACTIVO */}
          <label className="flex items-center gap-2 cursor-pointer text-white text-sm">
            <input
              type="checkbox"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              className="w-4 h-4 accent-brand-red"
            />
            Carta activa (visible en el visor)
          </label>
        </div>

        <div className="p-4 md:p-6 border-t border-neutral-800 flex flex-col md:flex-row gap-3 mb-24">
          {isEditing && (
            <Button variant="danger" onClick={handleDelete} disabled={busy} className="w-full md:w-auto">
              {deleting ? "Borrando…" : "Eliminar"}
            </Button>
          )}
          <Button variant="ghost" type="button" onClick={cerrar} disabled={saving || deleting} className="w-full md:w-auto border border-neutral-700">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={busy} fullWidth className="flex-1">
            {subiendo ? "Subiendo el PDF…" : saving ? "Guardando…" : isEditing ? "Actualizar" : "Guardar"}
          </Button>
        </div>
      </div>
     <CompresorModal open={compresorOpen} onClose={cerrarCompresor} />
      <ConfirmDialog
        open={confirmOpen} danger loading={deleting}
        title="¿Eliminar esta carta?"
        message="Deja de verse en el QR y en la web."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}