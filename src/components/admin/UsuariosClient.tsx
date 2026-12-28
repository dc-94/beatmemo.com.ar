// src/components/admin/UsuariosClient.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { invitarAdmin, cambiarRol, revocarAcceso, borrarInvitado, denegarInvitado, reenviarInvitacion } from "@/actions/roles";
import { Clock, Trash2, ShieldCheck, Ban, UserPlus, User, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmTipeo from "@/components/ui/ConfirmTipeo";

interface Admin { user_id: string; email: string; role: "SUPERADMIN" | "CM" | "VISITOR"; }
interface Invitado { email: string; rol: "SUPERADMIN" | "CM"; estado: "pendiente" | "denegado"; created_at: string; }

interface ConfirmState {
  titulo: string;
  mensaje: string;
  palabra: string;      
  peligro?: boolean;
  onOk: () => void;
}

export default function UsuariosClient({
  admins, invitados, miUserId,
}: { admins: Admin[]; invitados: Invitado[]; miUserId: string }) {
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState<"CM" | "SUPERADMIN">("CM");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

    const correr = async (
    fn: () => Promise<{ success: boolean; error?: string; fieldErrors?: Record<string, string[] | undefined> }>,
    msgOk: string
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await fn();
      if (res.success) { toast.success(msgOk); return true; }
      // Prioriza el mensaje puntual del campo (ej. "Solo cuentas de Google") sobre el genérico.
      const campoMsg = res.fieldErrors ? Object.values(res.fieldErrors).flat().find(Boolean) : undefined;
      toast.error(campoMsg || res.error || "No se pudo completar.");
      return false;
    } catch (e) {
      console.error(e);
      toast.error("Error de conexión.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleInvitar = () => {
    if (!email) return;
    const mail = email;
    const enviar = async () => {
      const fd = new FormData(); fd.set("email", mail); fd.set("rol", rol);
      const ok = await correr(() => invitarAdmin(fd), "Invitación enviada");
      if (ok) setEmail("");   // ← solo se limpia si se envió; si falló, el mail queda para corregir
      setConfirm(null);
    };
    // Invitar como SUPERADMIN escala privilegios → confirmación.
    if (rol === "SUPERADMIN") {
      setConfirm({
        titulo: "Invitar como superadmin",
        mensaje: `${mail} tendrá control total, incluida la gestión de usuarios.`,
        palabra: mail,
        peligro: true,
        onOk: enviar,
      });
    } else enviar();
  };

  const doCambiar = (userId: string, nuevoRol: string) => {
    const fd = new FormData(); fd.set("userId", userId); fd.set("rol", nuevoRol);
    correr(() => cambiarRol(fd), "Rol actualizado");
  };

  const handleCambiar = (a: Admin, nuevoRol: string) => {
    if (nuevoRol === "SUPERADMIN") {
      setConfirm({
        titulo: "Dar acceso total",
        mensaje: `${a.email} pasará a superadmin: control total, incluida la gestión de usuarios.`,
        palabra: a.email,
        peligro: true,
        onOk: () => { doCambiar(a.user_id, nuevoRol); setConfirm(null); },
      });
    } else {
      doCambiar(a.user_id, nuevoRol);
    }
  };
  const handleReenviar = (email: string) => {
    const fd = new FormData(); fd.set("email", email);
    correr(() => reenviarInvitacion(fd), "Invitación reenviada");
  };
  const handleRevocar = (a: Admin) => {
    setConfirm({
      titulo: "Quitar el acceso",
      mensaje: `${a.email} ya no va a poder entrar al panel.`,
      palabra: a.email,
      peligro: true,
      onOk: () => {
        const fd = new FormData(); fd.set("userId", a.user_id); fd.set("email", a.email);
        correr(() => revocarAcceso(fd), "Acceso revocado");
        setConfirm(null);
      },
    });
  };

  const handleBorrar = (mail: string) => {
    const fd = new FormData(); fd.set("email", mail);
    correr(() => borrarInvitado(fd), "Invitación borrada");
  };

  const handleDenegar = (mail: string) => {
    const fd = new FormData(); fd.set("email", mail);
    correr(() => denegarInvitado(fd), "Email bloqueado");
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <header>
        <h1 className="text-xl md:text-2xl font-bold text-white">Usuarios y roles</h1>
        <p className="text-sm text-neutral-400">Gestioná quién accede al panel.</p>
      </header>

      {/* INVITAR */}
      <section className="bg-neutral-900 border border-white/10 rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
          <UserPlus size={15} /> Invitar
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="email" aria-label="Correo de Google de la persona" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@gmail.com"
            className="flex-1 bg-neutral-950 border border-neutral-800 text-white p-2.5 rounded text-sm outline-none focus:border-brand-red"
          />
          <select
            value={rol} aria-label="Qué puede hacer" onChange={(e) => setRol(e.target.value as "CM" | "SUPERADMIN")}
            className="bg-neutral-950 border border-neutral-800 text-white p-2.5 rounded text-sm"
          >
            <option value="CM">Editor</option>
            <option value="SUPERADMIN">Superadmin</option>
          </select>
          <Button onClick={handleInvitar} disabled={saving || !email}>Invitar</Button>
        </div>
        <p className="text-xs text-neutral-500">
          El editor carga contenido. El superadmin, además, maneja usuarios y ve el historial. Si la persona nunca entró, la invitación queda pendiente hasta su primer ingreso.
        </p>
      </section>

      {/* CON ACCESO */}
      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Con acceso ({admins.length})</h2>
        {admins.map((a) => (
          <div key={a.user_id} className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-neutral-900 border border-white/10 rounded-lg p-3 sm:flex-nowrap">
            <span className={`w-8 h-8 rounded-full grid place-items-center flex-none ${a.role === "SUPERADMIN" ? "bg-amber-500/15 text-amber-400" : "bg-white/5 text-neutral-400"}`}>
              {a.role === "SUPERADMIN" ? <ShieldCheck size={16} /> : <User size={16} />}
            </span>
            <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] sm:basis-0">
              <p className="text-sm text-white truncate">
                {a.email}{a.user_id === miUserId && <span className="text-neutral-500"> (vos)</span>}
              </p>
            </div>
            <select
              value={a.role}
              aria-label={`Permisos de ${a.email}`}
              onChange={(e) => handleCambiar(a, e.target.value)}
              disabled={saving || a.user_id === miUserId}
              className="bg-neutral-950 border border-neutral-800 text-white p-1.5 rounded text-xs disabled:opacity-40 ml-11 mr-auto sm:mx-0"
            >
              <option value="SUPERADMIN">Superadmin</option>
              <option value="CM">Editor</option>
            </select>
            <button
              onClick={() => handleRevocar(a)}
              disabled={saving || a.user_id === miUserId}
              className="text-neutral-500 hover:text-red-400 disabled:opacity-30 grid size-11 shrink-0 place-items-center"
              aria-label={`Quitar el acceso a ${a.email}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </section>

      {/* PENDIENTES */}
      {invitados.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
            <Clock size={14} /> Pendientes ({invitados.length})
          </h2>
          {invitados.map((i) => {
            const denegado = i.estado === "denegado";
            return (
              <div key={i.email} className={`flex flex-wrap items-center gap-x-3 rounded-lg p-3 border sm:flex-nowrap ${denegado ? "bg-red-950/20 border-red-900/40" : "bg-neutral-900/50 border-dashed border-white/10"}`}>
                <span className={`w-8 h-8 rounded-full grid place-items-center flex-none ${denegado ? "bg-red-500/15 text-red-400" : "bg-white/5 text-neutral-500"}`}>
                  {denegado ? <Ban size={15} /> : <Clock size={15} />}
                </span>
                <p className="min-w-0 flex-1 basis-[calc(100%-3rem)] text-sm text-neutral-400 truncate sm:basis-0">{i.email}</p>
                <span className="mr-auto text-xs text-neutral-400 flex-none sm:mr-0">
                  {denegado ? "Bloqueado" : `${i.rol === "SUPERADMIN" ? "Superadmin" : "Editor"}, pendiente`}
                </span>
                {!denegado && (
                  <button onClick={() => handleReenviar(i.email)} disabled={saving}
                    className="text-neutral-500 hover:text-white disabled:opacity-30 grid size-11 shrink-0 place-items-center" aria-label="Reenviar" title="Reenviar invitación por mail">
                    <Send size={15} />
                  </button>
                )}
                {!denegado && (
                  <button onClick={() => handleDenegar(i.email)} disabled={saving}
                    className="text-neutral-500 hover:text-red-400 disabled:opacity-30 grid size-11 shrink-0 place-items-center" aria-label="Denegar" title="Bloquear este email">
                    <Ban size={15} />
                  </button>
                )}
                <button onClick={() => handleBorrar(i.email)} disabled={saving}
                  className="text-neutral-500 hover:text-white disabled:opacity-30 grid size-11 shrink-0 place-items-center" aria-label="Borrar" title="Sacar de la lista">
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </section>
      )}

      {confirm && (
        <ConfirmTipeo
          titulo={confirm.titulo}
          mensaje={confirm.mensaje}
          palabra={confirm.palabra}
          peligro={confirm.peligro}
          onConfirm={confirm.onOk}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
