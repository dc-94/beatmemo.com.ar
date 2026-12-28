// src/app/(site)/privacidad/page.tsx
// Base legal: Ley 25.326 (arts. 5, 6, 9, 11, 12, 14 y 16) y Resolución AAIP 14/2018,
// que obliga a mostrar el aviso sobre la Agencia (sección "Tus derechos").
//
// Describe lo que el sitio hace HOY. Si se suma algo que junte datos (Google
// Analytics, un formulario que guarde, un newsletter), hay que actualizarla ANTES.
import { metadataPagina } from "@/lib/metadata";
import { whatsappLink, LEGAL } from "@/lib/config";
import PaginaLegal, { LinkLegal, type SeccionLegal } from "@/components/shared/PaginaLegal";

export const metadata = metadataPagina({
  ruta: "/privacidad",
  titulo: "Política de privacidad",
  descripcion: "Qué datos personales usa el sitio de Beatmemo, para qué, con quién se comparten y cómo pedir que se corrijan o se borren.",
  imagen: "/og/default.jpg",
});

const SECCIONES: SeccionLegal[] = [
  {
    id: "responsable",
    titulo: "Quién es responsable",
    texto: (
      <p>
        {LEGAL.razonSocial}, CUIT {LEGAL.cuit}, {LEGAL.direccion}, {LEGAL.ciudad}. Para cualquier tema de datos personales
        escribinos a <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal>.
      </p>
    ),
  },
  {
    id: "que-datos",
    titulo: "Qué datos usamos y para qué",
    texto: (
      <>
        <ul>
          <li>
            <strong>Si nos escribís por WhatsApp o por correo:</strong> tu número o tu dirección, tu nombre y lo que nos
            cuentes. Los usamos para responderte y organizar la reserva o el evento. El formulario del Rooftop no guarda
            nada: arma el mensaje y abre WhatsApp para que lo mandes vos.
          </li>
          <li>
            <strong>Si reservás una visita para una escuela:</strong> los datos que cargás en Calendly. Los usamos para
            coordinar la visita.
          </li>
          <li>
            <strong>Si nos mandás un currículum:</strong> lo que hayas incluido. Lo usamos solo para búsquedas de personal.
          </li>
          <li>
            <strong>Si una página falla:</strong> registramos el error, la página, el tipo de navegador y la calidad de la
            conexión. No guardamos tu nombre ni tu contacto.
          </li>
          <li>
            <strong>Al visitar el sitio:</strong> la empresa que lo aloja recibe tu dirección IP, como ocurre en cualquier
            página de internet, para poder mostrártelo y protegerlo de ataques.
          </li>
        </ul>
        <p>
          Dar tus datos es voluntario. Si preferís no hacerlo, podés usar el sitio igual, pero no vamos a poder confirmarte
          una reserva a distancia.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    titulo: "Cookies",
    texto: (
      <p>
        Usamos una sola, propia: recuerda durante 24 horas que ya viste la animación de entrada, para no repetirla. No
        tenemos cookies de publicidad ni de estadísticas. El calendario de Calendly puede usar las suyas cuando lo abrís.
      </p>
    ),
  },
  {
    id: "con-quien",
    titulo: "Con quién los compartimos",
    texto: (
      <>
        <p>
          No vendemos ni cedemos tus datos para publicidad. Trabajamos con empresas que nos dan el servicio y que los
          reciben solo para eso: Vercel (alojamiento), Supabase (base de datos), Cloudinary (fotos), WhatsApp, Google
          (correo) y Calendly (visitas de escuelas).
        </p>
        <p>
          Esas empresas tienen servidores fuera de Argentina, en países que pueden tener otras reglas de protección de
          datos. Al escribirnos o reservar por esos medios, aceptás ese traslado. Si no querés que ocurra, podés venir
          al local y resolverlo en persona.
        </p>
      </>
    ),
  },
  {
    id: "cuanto-tiempo",
    titulo: "Cuánto tiempo los guardamos",
    texto: (
      <p>
        El necesario para atender tu consulta, tu reserva o tu evento, y después solo lo que nos exija la ley. Podés pedir
        que los borremos antes.
      </p>
    ),
  },
  {
    id: "derechos",
    titulo: "Tus derechos",
    texto: (
      <>
        <p>
          Podés pedirnos ver, corregir, actualizar o borrar tus datos. Escribinos a{" "}
          <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal> y contanos qué necesitás. Vamos a pedirte que
          acredites tu identidad, para no darle tus datos a otra persona. Respondemos los pedidos de acceso dentro de los 10
          días corridos, y los de corrección o borrado dentro de los 5 días hábiles.
        </p>
        <p>
          El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma
          gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto, conforme lo
          establecido en el artículo 14, inciso 3 de la Ley N° 25.326.
        </p>
        <p>
          La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la
          atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
          incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
        <p>
          <LinkLegal href="https://www.argentina.gob.ar/aaip/datospersonales/derechos">
            Cómo hacer un reclamo ante la Agencia
          </LinkLegal>
        </p>
      </>
    ),
  },
  {
    id: "menores",
    titulo: "Chicos y chicas",
    texto: (
      <p>
        El sitio no les pide datos a menores. Las visitas de escuelas las reserva la institución: no hace falta que cargue
        los nombres de los alumnos.
      </p>
    ),
  },
  {
    id: "cambios",
    titulo: "Cambios en esta política",
    texto: (
      <p>
        Si empezamos a usar datos de otra manera, lo vamos a contar acá antes de hacerlo y vas a ver la nueva fecha al
        principio. Si algo no quedó claro, preguntanos por <LinkLegal href={whatsappLink()}>WhatsApp</LinkLegal>.
      </p>
    ),
  },
];

export default function PrivacidadPage() {
  return (
    <PaginaLegal
      titulo="Política de privacidad"
      resumen={
        <p>
          No hace falta registrarse para usar el sitio y no vendemos tus datos. Usamos solo los que nos das cuando nos
          escribís o reservás, y los borramos si nos lo pedís.
        </p>
      }
      actualizado={LEGAL.privacidad}
      secciones={SECCIONES}
      otra={{ href: "/terminos", texto: "Leer los términos y condiciones" }}
    />
  );
}
