// src/components/admin/ConfigClient.tsx
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { updateConfigSitio } from "@/actions/config-sitio";
import Button from "@/components/ui/Button";
import Campo, { Casilla, ResumenErrores, inputCls } from "./Campo";
import { leerTurnos, semanaDeHorarios, type FranjaHoraria } from "@/lib/horarios";
import type { MuseoVisitas, SiteConfig } from "@/lib/site-config";
import { campoFechaHoraAR } from "@/utils/date";

const ETIQUETAS = {
  telefono_intl: "Teléfono",
  whatsapp_numero: "WhatsApp",
  horarios: "Horarios",
  instagram_url: "Instagram",
  facebook_url: "Facebook",
  google_review_url: "Link de reseñas",
  banner_mensaje: "Mensaje del aviso",
  banner_vence: "Hasta cuándo se ve el aviso",
  museo_visitas: "Visitas al museo",
};

type Errores = Partial<Record<keyof typeof ETIQUETAS, string[]>>;

const VISITAS_INICIALES: MuseoVisitas = {
  guia_gratuita: { dia: "Domingos", hora: "11:00", nota: "Sin reserva previa." },
  escuelas: { reservas_modo: "activas", mensaje: "", mostrar_whatsapp: true, idiomas_nota: "Disponible en Inglés y Español." },
};

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-neutral-800 pt-6">
      <h2 className="font-serif text-lg text-white">{titulo}</h2>
      {children}
    </section>
  );
}

export default function ConfigClient({ config }: { config: Partial<SiteConfig> | null }) {
  const [horarios, setHorarios] = useState<FranjaHoraria[]>(config?.horarios ?? []);
  const [bannerActivo, setBannerActivo] = useState<boolean>(config?.banner_activo ?? false);
  const [museoVisitas, setMuseoVisitas] = useState<MuseoVisitas>(config?.museo_visitas ?? VISITAS_INICIALES);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<Errores>({});

  const { guia_gratuita: guia, escuelas } = museoVisitas;

  const setHorario = (i: number, campo: keyof FranjaHoraria, val: string) =>
    setHorarios(horarios.map((h, idx) => (idx === i ? { ...h, [campo]: val } : h)));
  const setGuia = (campo: keyof MuseoVisitas["guia_gratuita"], val: string) =>
    setMuseoVisitas((m) => ({ ...m, guia_gratuita: { ...m.guia_gratuita, [campo]: val } }));
  const setEscuelas = <K extends keyof MuseoVisitas["escuelas"]>(campo: K, val: MuseoVisitas["escuelas"][K]) =>
    setMuseoVisitas((m) => ({ ...m, escuelas: { ...m.escuelas, [campo]: val } }));

  // La misma lectura que usan el sitio y Google: si acá no se entiende, allá tampoco.
  const completos = horarios.filter((h) => h.dias.trim() && h.horario.trim());
  const horariosClaros =
    completos.length === 0 || (semanaDeHorarios(completos) !== null && completos.every((h) => leerTurnos(h.horario) !== null));

  // onSubmit y no action: con action, React vacía lo escrito aunque el guardado falle.
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("horarios", JSON.stringify(completos));
    formData.set("banner_activo", String(bannerActivo));
    formData.set("museo_visitas", JSON.stringify(museoVisitas));

    setGuardando(true);
    setErrores({});
    try {
      const res = await updateConfigSitio(formData);
      if (res.success) toast.success("Configuración guardada");
      else {
        toast.error(res.error || "No se pudo guardar");
        setErrores((res.fieldErrors as Errores | undefined) ?? {});
      }
    } catch (err) {
      console.error("[ConfigClient]", err);
      toast.error("No hay conexión. Probá de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-white">Configuración del sitio</h1>
        <p className="text-sm text-neutral-400">
          Vale para todas las páginas. El aviso y el link del Rooftop se editan en{" "}
          <Link href="/admin/rooftop?seccion=aviso" className="text-brand-gold underline underline-offset-2">Rooftop</Link>.
        </p>
      </div>

      <Seccion titulo="Contacto">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo etiqueta="Teléfono" ayuda="Con el código de país, para que se pueda llamar desde el sitio." error={errores.telefono_intl?.[0]}>
            {(p) => <input {...p} name="telefono_intl" type="tel" defaultValue={config?.telefono_intl ?? ""} placeholder="+5493412023737" />}
          </Campo>
          <Campo etiqueta="WhatsApp" ayuda="Solo números, sin + ni espacios." error={errores.whatsapp_numero?.[0]}>
            {(p) => <input {...p} name="whatsapp_numero" inputMode="numeric" defaultValue={config?.whatsapp_numero ?? ""} placeholder="5493412023737" />}
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Horarios">
        <p className="text-sm text-neutral-400">Se ven en el sitio y son los que lee Google.</p>
        <div className="space-y-2">
          {horarios.map((h, i) => (
            <div key={i} className="flex items-center gap-2">
              <input value={h.dias} onChange={(e) => setHorario(i, "dias", e.target.value)} aria-label={`Días, renglón ${i + 1}`} placeholder="Lunes a jueves" className={inputCls} />
              <input value={h.horario} onChange={(e) => setHorario(i, "horario", e.target.value)} aria-label={`Horario, renglón ${i + 1}`} placeholder="8:30 a 00:30" className={inputCls} />
              <button type="button" onClick={() => setHorarios(horarios.filter((_, idx) => idx !== i))} aria-label={`Quitar ${h.dias || "el renglón"}`} className="grid size-11 shrink-0 place-items-center text-red-500 hover:text-red-400">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        {!horariosClaros && (
          <p role="status" className="text-sm text-amber-400">
            Hay un renglón que Google no va a entender. Escribilo así: «Viernes y sábados» y «8:30 a 2:00». Los días que no abren no se cargan.
          </p>
        )}
        {errores.horarios?.[0] && <p role="alert" className="text-sm text-red-400">{errores.horarios[0]}</p>}
        <Button type="button" variant="secondary" size="sm" onClick={() => setHorarios([...horarios, { dias: "", horario: "" }])}>
          <Plus size={16} /> Agregar horario
        </Button>
      </Seccion>

      <Seccion titulo="Redes y reseñas">
        <Campo etiqueta="Instagram" error={errores.instagram_url?.[0]}>
          {(p) => <input {...p} name="instagram_url" type="url" defaultValue={config?.instagram_url ?? ""} placeholder="https://www.instagram.com/…" />}
        </Campo>
        <Campo etiqueta="Facebook" error={errores.facebook_url?.[0]}>
          {(p) => <input {...p} name="facebook_url" type="url" defaultValue={config?.facebook_url ?? ""} placeholder="https://www.facebook.com/…" />}
        </Campo>
        <Campo etiqueta="Link para dejar una reseña en Google" ayuda="Lo usan el botón del inicio y el del menú QR." error={errores.google_review_url?.[0]}>
          {(p) => <input {...p} name="google_review_url" type="url" defaultValue={config?.google_review_url ?? ""} placeholder="https://g.page/r/…" />}
        </Campo>
      </Seccion>

      <Seccion titulo="Aviso temporal">
        <Casilla etiqueta="Mostrar un aviso arriba de todo el sitio" checked={bannerActivo} onChange={(e) => setBannerActivo(e.target.checked)} />
        {/* Se oculta en vez de quitarse: así, apagar el aviso no borra el texto. */}
        <div hidden={!bannerActivo} className="space-y-4">
          <Campo etiqueta="Mensaje" error={errores.banner_mensaje?.[0]}>
            {(p) => <input {...p} name="banner_mensaje" maxLength={200} defaultValue={config?.banner_mensaje ?? ""} placeholder="El 25 de diciembre no abrimos. ¡Felices fiestas!" />}
          </Campo>
          <Campo etiqueta="Se ve hasta" opcional ayuda="A esa hora se apaga solo. Vacío, queda hasta que lo apagues." error={errores.banner_vence?.[0]}>
            {(p) => <input {...p} type="datetime-local" name="banner_vence" defaultValue={config?.banner_vence ? campoFechaHoraAR(config.banner_vence) : ""} />}
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Visita guiada gratuita">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Campo etiqueta="Día">
            {(p) => <input {...p} value={guia.dia} onChange={(e) => setGuia("dia", e.target.value)} maxLength={40} placeholder="Domingos" />}
          </Campo>
          <Campo etiqueta="Hora">
            {(p) => <input {...p} value={guia.hora} onChange={(e) => setGuia("hora", e.target.value)} maxLength={20} placeholder="11:00" />}
          </Campo>
          <Campo etiqueta="Aclaración" opcional>
            {(p) => <input {...p} value={guia.nota} onChange={(e) => setGuia("nota", e.target.value)} maxLength={120} placeholder="Sin reserva previa." />}
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Visitas de escuelas">
        <fieldset>
          <legend className="mb-2 text-sm text-neutral-300">Qué ve una escuela que quiere reservar</legend>
          {([
            ["activas", "El calendario para elegir fecha"],
            ["mensaje", "Un mensaje, sin calendario"],
          ] as const).map(([modo, texto]) => (
            <label key={modo} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-white">
              <input type="radio" name="reservas_modo" checked={escuelas.reservas_modo === modo} onChange={() => setEscuelas("reservas_modo", modo)} className="size-5 shrink-0 accent-brand-red" />
              {texto}
            </label>
          ))}
        </fieldset>

        {escuelas.reservas_modo === "mensaje" && (
          <>
            <Campo etiqueta="Mensaje" ayuda="Se ve en el inicio, en el museo y en visitas guiadas." error={errores.museo_visitas?.[0]}>
              {(p) => (
                <textarea {...p} value={escuelas.mensaje} onChange={(e) => setEscuelas("mensaje", e.target.value)} rows={3} maxLength={500}
                  placeholder="Las reservas para escuelas abren en febrero." />
              )}
            </Campo>
            <Casilla etiqueta="Agregar un botón de WhatsApp para consultas" checked={escuelas.mostrar_whatsapp} onChange={(e) => setEscuelas("mostrar_whatsapp", e.target.checked)} />
          </>
        )}

        <Campo etiqueta="Idiomas" opcional>
          {(p) => <input {...p} value={escuelas.idiomas_nota} onChange={(e) => setEscuelas("idiomas_nota", e.target.value)} maxLength={120} placeholder="Disponible en Inglés y Español." />}
        </Campo>
      </Seccion>

      <div className="border-t border-neutral-800 pt-6">
        <ResumenErrores errores={errores} etiquetas={ETIQUETAS} />
        <Button type="submit" disabled={guardando} className="px-6">
          {guardando ? "Guardando…" : "Guardar configuración"}
        </Button>
      </div>
    </form>
  );
}
