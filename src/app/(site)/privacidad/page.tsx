// src/app/(site)/privacidad/page.tsx
// Texto legal formal. Normas citadas: Ley 25.326 (arts. 4, 5, 6, 9, 10, 11, 12, 14, 16 y 25)
// y Resolución AAIP 14/2018, que obliga a mostrar los dos avisos de "Derechos del titular".
//
// Describe lo que el sitio hace HOY. Si se suma algo que junte datos (Google
// Analytics, un formulario que guarde, un newsletter), hay que actualizarla ANTES.
import { metadataPagina } from "@/lib/metadata";
import { LEGAL } from "@/lib/config";
import PaginaLegal, { LinkLegal, type SeccionLegal } from "@/components/shared/PaginaLegal";

export const metadata = metadataPagina({
  ruta: "/privacidad",
  titulo: "Política de privacidad",
  descripcion: "Política de privacidad de Beatmemo conforme a la Ley 25.326: datos tratados, finalidad, destinatarios y ejercicio de los derechos del titular.",
  imagen: "/og/default.jpg",
});

const SECCIONES: SeccionLegal[] = [
  {
    id: "responsable",
    titulo: "Responsable del tratamiento",
    texto: (
      <p>
        El responsable del tratamiento de los datos personales es {LEGAL.razonSocial}, CUIT {LEGAL.cuit}, con domicilio legal
        en {LEGAL.direccion}, {LEGAL.ciudad} (en adelante, «{LEGAL.nombreFantasia}»). Las comunicaciones referidas a datos
        personales deberán dirigirse a <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal>.
      </p>
    ),
  },
  {
    id: "alcance",
    titulo: "Marco normativo y alcance",
    texto: (
      <p>
        La presente Política se dicta de conformidad con la{" "}
        <LinkLegal href="https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm">
          Ley N°&nbsp;25.326 de Protección de los Datos Personales
        </LinkLegal>{" "}
        y sus normas reglamentarias y complementarias. Alcanza al sitio web, a sus subdominios (en conjunto, el «Sitio») y a
        las comunicaciones que se inicien desde ellos.
      </p>
    ),
  },
  {
    id: "datos-y-finalidad",
    titulo: "Datos tratados y finalidad",
    texto: (
      <>
        <p>{LEGAL.nombreFantasia} trata exclusivamente los siguientes datos, para las finalidades que se indican:</p>
        <ul>
          <li>
            <strong>Consultas y reservas:</strong> número telefónico o correo electrónico, nombre y contenido del mensaje
            remitido por WhatsApp o por correo, a fin de responder la consulta y gestionar la reserva o el evento. El
            formulario de cotización del Rooftop no almacena datos: confecciona un mensaje que el propio usuario envía por
            WhatsApp.
          </li>
          <li>
            <strong>Visitas de instituciones educativas:</strong> datos ingresados en la plataforma Calendly, a fin de
            coordinar la visita.
          </li>
          <li>
            <strong>Postulaciones laborales:</strong> datos contenidos en los antecedentes que el interesado remita, a fin de
            evaluar su incorporación.
          </li>
          <li>
            <strong>Registro técnico de fallas:</strong> descripción del error, página, tipo de dispositivo y navegador y
            calidad de la conexión, a fin de corregir el funcionamiento del Sitio. No se registran el nombre ni los datos de
            contacto del visitante.
          </li>
          <li>
            <strong>Datos de conexión:</strong> dirección IP, recibida por el proveedor de alojamiento a fin de prestar el
            servicio y preservar su seguridad.
          </li>
          <li>
            <strong>Personal autorizado:</strong> correo electrónico y registro de operaciones de quienes administran el
            Sitio, a fin de controlar los accesos.
          </li>
        </ul>
        <p>No se solicitan datos sensibles ni se adoptan decisiones automatizadas con efectos jurídicos sobre las personas.</p>
      </>
    ),
  },
  {
    id: "consentimiento",
    titulo: "Consentimiento y carácter facultativo",
    texto: (
      <>
        <p>
          El suministro de datos personales es voluntario. La negativa a proporcionarlos no impide la navegación del Sitio,
          pero podrá imposibilitar la respuesta a una consulta o la confirmación de una reserva a distancia. El titular
          responde por la exactitud de los datos que suministra.
        </p>
        <p>
          El tratamiento se funda en el consentimiento libre, expreso e informado del titular o en las excepciones previstas en
          el artículo 5 de la Ley N°&nbsp;25.326, entre ellas la relación contractual. El consentimiento podrá ser revocado en
          cualquier momento, sin efectos retroactivos.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    titulo: "Cookies",
    texto: (
      <p>
        El Sitio utiliza una única cookie propia destinada a los visitantes, que registra durante 24 horas la visualización de
        la animación de ingreso a efectos de no repetirla. El panel de administración utiliza, además, las cookies necesarias
        para mantener la sesión del personal autorizado. No se emplean cookies publicitarias ni estadísticas. La plataforma
        Calendly podrá instalar las propias cuando el usuario acceda al calendario de reservas.
      </p>
    ),
  },
  {
    id: "destinatarios",
    titulo: "Destinatarios de los datos",
    texto: (
      <>
        <p>
          {LEGAL.nombreFantasia} no vende datos personales ni los cede a terceros con fines publicitarios. Para el
          funcionamiento del Sitio y la atención de las consultas intervienen los siguientes prestadores de servicios: Vercel
          (alojamiento), Supabase (base de datos), Cloudinary (imágenes), DonWeb (correo electrónico), Google (correo
          electrónico del Rooftop y acceso del personal), WhatsApp (mensajería) y Calendly (reserva de visitas).
        </p>
        <p>
          Los datos podrán ser comunicados, asimismo, a las autoridades judiciales o administrativas competentes cuando una
          norma o una orden fundada así lo exija.
        </p>
      </>
    ),
  },
  {
    id: "transferencia-internacional",
    titulo: "Transferencia internacional",
    texto: (
      <p>
        Algunos de los prestadores mencionados almacenan o procesan información fuera de la República Argentina, incluso en
        países, como los Estados Unidos de América, que no integran la{" "}
        <LinkLegal href="https://www.argentina.gob.ar/transferencias-internacionales">
          nómina de jurisdicciones con nivel adecuado de protección
        </LinkLegal>{" "}
        reconocida por la autoridad de control. Al remitir voluntariamente sus datos por esos medios, el titular, debidamente
        informado de ello, presta su consentimiento para dicha transferencia, en los términos del artículo 12 de la Ley
        N°&nbsp;25.326 y sus normas reglamentarias. Quien no desee prestarlo podrá efectuar su consulta en forma presencial.
      </p>
    ),
  },
  {
    id: "conservacion",
    titulo: "Plazo de conservación",
    texto: (
      <p>
        Los datos se conservarán durante el tiempo necesario para cumplir la finalidad que motivó su recolección y, vencido
        este, únicamente por los plazos que impongan las obligaciones legales aplicables. Cuando dejen de ser necesarios o
        pertinentes serán suprimidos, conforme al artículo 4 de la Ley N°&nbsp;25.326.
      </p>
    ),
  },
  {
    id: "seguridad",
    titulo: "Seguridad y confidencialidad",
    texto: (
      <p>
        {LEGAL.nombreFantasia} adopta medidas técnicas y organizativas destinadas a preservar la seguridad de los datos, entre
        ellas el cifrado de las comunicaciones y la restricción de accesos según el rol de cada usuario autorizado. Quienes
        intervienen en el tratamiento se encuentran obligados al secreto profesional, conforme a los artículos 9 y 10 de la Ley
        N°&nbsp;25.326.
      </p>
    ),
  },
  {
    id: "derechos",
    titulo: "Derechos del titular",
    texto: (
      <>
        <p>
          El titular podrá ejercer los derechos de acceso, rectificación, actualización y supresión de sus datos mediante
          solicitud dirigida a <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal>, previa acreditación de su
          identidad. {LEGAL.nombreFantasia} responderá las solicitudes de acceso dentro de los diez (10) días corridos, y
          cumplirá las de rectificación, actualización o supresión dentro de los cinco (5) días hábiles de recibidas.
        </p>
        <p>
          El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a
          intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto, conforme lo establecido en
          el artículo 14, inciso 3 de la Ley N°&nbsp;25.326.
        </p>
        <p>
          La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N°&nbsp;25.326, tiene la
          atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
          incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
        <p>
          <LinkLegal href="https://www.argentina.gob.ar/aaip/datospersonales/derechos">
            Información sobre reclamos ante la Agencia
          </LinkLegal>
        </p>
      </>
    ),
  },
  {
    id: "menores",
    titulo: "Menores de edad",
    texto: (
      <p>
        El Sitio no está dirigido a recolectar datos de menores de edad. Las visitas escolares son reservadas por la
        institución educativa, que deberá abstenerse de consignar datos personales de los alumnos.
      </p>
    ),
  },
  {
    id: "modificaciones",
    titulo: "Modificaciones",
    texto: (
      <p>
        {LEGAL.nombreFantasia} podrá modificar la presente Política. La versión vigente será la publicada en el Sitio, con
        indicación de la fecha de su última actualización. Todo tratamiento con una finalidad distinta será informado en forma
        previa y, cuando corresponda, requerirá un nuevo consentimiento del titular.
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
          En pocas palabras: no hace falta registrarse, no vendemos datos personales y solo usamos los que nos envían para
          responder o reservar. Este resumen es orientativo; rigen las cláusulas que siguen.
        </p>
      }
      actualizado={LEGAL.privacidad}
      secciones={SECCIONES}
      otra={{ href: "/terminos", texto: "Leer los términos y condiciones" }}
    />
  );
}
