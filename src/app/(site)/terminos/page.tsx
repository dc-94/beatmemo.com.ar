// src/app/(site)/terminos/page.tsx
// Texto legal formal. Normas citadas: Ley 24.240 (arts. 7, 8, 10 bis, 37 y 40),
// Código Civil y Comercial (art. 1109), Ley 24.788, Ley 26.588, Ley 11.723 y Ley 22.362.
// Si cambia una cláusula, cambiar también la fecha en LEGAL.terminos (config.ts).
import { metadataPagina } from "@/lib/metadata";
import { LEGAL } from "@/lib/config";
import PaginaLegal, { LinkLegal, type SeccionLegal } from "@/components/shared/PaginaLegal";

export const metadata = metadataPagina({
  ruta: "/terminos",
  titulo: "Términos y condiciones",
  descripcion: "Términos y condiciones de uso del sitio web de Beatmemo: oferta, promociones, espectáculos, reservas, propiedad intelectual y reclamos.",
  imagen: "/og/default.jpg",
});

const SECCIONES: SeccionLegal[] = [
  {
    id: "titular",
    titulo: "Titular del Sitio",
    texto: (
      <>
        <p>
          El presente sitio web y sus subdominios (en adelante, el «Sitio») son de titularidad de {LEGAL.razonSocial}, CUIT{" "}
          {LEGAL.cuit}, con domicilio legal en {LEGAL.direccion}, {LEGAL.ciudad} (en adelante, «{LEGAL.nombreFantasia}»).
        </p>
        <p>
          {LEGAL.nombreFantasia} explota el pub y el museo ubicados en {LEGAL.direccion} y el espacio para eventos Rooftop,
          con ingreso por {LEGAL.direccionRooftop} (en adelante, los «Establecimientos»).
        </p>
      </>
    ),
  },
  {
    id: "objeto",
    titulo: "Objeto y aceptación",
    texto: (
      <>
        <p>
          Los presentes términos y condiciones (en adelante, los «Términos») regulan el acceso y la utilización del Sitio por
          parte de toda persona que lo visite (en adelante, el «Usuario»). La utilización del Sitio implica el conocimiento y
          la aceptación de los Términos. Quien no los acepte deberá abstenerse de utilizarlo.
        </p>
        <p>
          El Sitio tiene carácter informativo. A través de él no se celebran compraventas ni se procesan pagos, y su uso es
          gratuito y no requiere registro.
        </p>
      </>
    ),
  },
  {
    id: "uso",
    titulo: "Uso permitido",
    texto: (
      <>
        <p>
          El Usuario se obliga a utilizar el Sitio de conformidad con la ley, la buena fe y los presentes Términos. Queda
          prohibido:
        </p>
        <ul>
          <li>acceder o intentar acceder sin autorización a áreas restringidas, cuentas o sistemas;</li>
          <li>introducir programas maliciosos, o alterar, sobrecargar o interrumpir el funcionamiento del Sitio;</li>
          <li>extraer contenidos en forma masiva o automatizada con fines comerciales sin autorización previa y escrita;</li>
          <li>utilizar el Sitio para suplantar la identidad de terceros o lesionar sus derechos.</li>
        </ul>
      </>
    ),
  },
  {
    id: "oferta",
    titulo: "Precios, oferta y publicidad",
    texto: (
      <>
        <p>
          Los precios y las promociones publicados en el Sitio obligan a {LEGAL.nombreFantasia} durante el plazo de su
          vigencia y con las modalidades, condiciones y limitaciones allí indicadas, en los términos de los artículos 7 y 8 de
          la{" "}
          <LinkLegal href="https://www.argentina.gob.ar/normativa/nacional/638/actualizacion">
            Ley N°&nbsp;24.240 de Defensa del Consumidor
          </LinkLegal>
          .
        </p>
        <p>
          {LEGAL.nombreFantasia} podrá modificar los precios y revocar las promociones para lo sucesivo, mediante su
          difusión por medios similares a los empleados para darlos a conocer.
        </p>
      </>
    ),
  },
  {
    id: "promociones-de-terceros",
    titulo: "Promociones de entidades financieras",
    texto: (
      <p>
        Los reintegros y descuentos ofrecidos por bancos, emisoras de tarjetas y billeteras virtuales se rigen, además, por las
        bases y condiciones de la entidad correspondiente, que determina los topes, los medios de pago alcanzados y los plazos
        de acreditación. Se recomienda al Usuario consultarlas antes de efectuar el pago.
      </p>
    ),
  },
  {
    id: "espectaculos",
    titulo: "Espectáculos y eventos",
    texto: (
      <>
        <p>
          La programación publicada podrá ser modificada, reprogramada o cancelada por razones de caso fortuito, fuerza mayor
          u otras causas justificadas. Toda modificación será informada en la agenda del Sitio.
        </p>
        <p>
          Si el Usuario hubiera abonado un importe por un espectáculo cancelado o reprogramado, conservará los derechos que le
          reconocen el artículo 10 bis de la Ley N°&nbsp;24.240 y demás normas aplicables, incluida la restitución de lo pagado
          cuando corresponda.
        </p>
      </>
    ),
  },
  {
    id: "reservas",
    titulo: "Reservas",
    texto: (
      <>
        <p>
          Las solicitudes de reserva de mesas y de eventos en el Rooftop se cursan por WhatsApp o por los demás medios de
          contacto publicados. La solicitud no importa, por sí sola, la confirmación de la reserva, que quedará perfeccionada
          cuando {LEGAL.nombreFantasia} la confirme en forma expresa por el mismo medio.
        </p>
        <p>
          Las visitas guiadas para instituciones educativas se reservan mediante la plataforma Calendly, que remite la
          confirmación al correo electrónico informado por el solicitante.
        </p>
      </>
    ),
  },
  {
    id: "alcohol",
    titulo: "Bebidas alcohólicas",
    texto: (
      <p>
        De conformidad con la{" "}
        <LinkLegal href="https://www.argentina.gob.ar/normativa/nacional/norma-42480/texto">Ley N°&nbsp;24.788</LinkLegal>, se
        encuentra prohibido el expendio de bebidas alcohólicas a menores de 18 años. {LEGAL.nombreFantasia} podrá requerir la
        exhibición de un documento que acredite la edad. Beber con moderación. Prohibida su venta a menores de 18 años.
      </p>
    ),
  },
  {
    id: "sin-tacc",
    titulo: "Alimentos libres de gluten y alérgenos",
    texto: (
      <>
        <p>
          Los productos identificados en el Sitio o en la carta como «Libre de gluten» o «Sin TACC» son los alcanzados por la
          certificación con la que cuenta {LEGAL.nombreFantasia}, en el marco de la{" "}
          <LinkLegal href="https://www.argentina.gob.ar/normativa/nacional/ley-26588-162428/actualizacion">
            Ley N°&nbsp;26.588
          </LinkLegal>{" "}
          y sus normas reglamentarias. Los productos que no lleven esa identificación no deben considerarse libres de gluten.
        </p>
        <p>
          Se solicita a las personas con enfermedad celíaca, alergias o intolerancias alimentarias que lo informen al personal
          antes de realizar su pedido.
        </p>
      </>
    ),
  },
  {
    id: "propiedad-intelectual",
    titulo: "Propiedad intelectual e industrial",
    texto: (
      <>
        <p>
          Los textos, fotografías, diseños, logotipos, audios y demás contenidos del Sitio son propiedad de{" "}
          {LEGAL.nombreFantasia} o se utilizan con autorización de sus titulares, y se encuentran protegidos por las leyes
          N°&nbsp;11.723 de Propiedad Intelectual y N°&nbsp;22.362 de Marcas. Se prohíbe su reproducción, distribución o transformación
          total o parcial sin autorización previa y escrita, salvo las excepciones legales. Se permite enlazar al Sitio.
        </p>
        <p>
          Las marcas, nombres y obras de terceros mencionados en el Sitio, incluidos los vinculados a The Beatles, pertenecen a
          sus respectivos titulares. Salvo indicación expresa, su mención no implica patrocinio, asociación ni respaldo.
        </p>
      </>
    ),
  },
  {
    id: "terceros",
    titulo: "Enlaces y servicios de terceros",
    texto: (
      <p>
        El Sitio contiene enlaces a servicios prestados por terceros, tales como WhatsApp, Calendly, Instagram, Facebook y
        Google. Dichos servicios se rigen por sus propios términos y políticas, cuyo contenido y funcionamiento son ajenos al
        control de {LEGAL.nombreFantasia}.
      </p>
    ),
  },
  {
    id: "responsabilidad",
    titulo: "Disponibilidad y responsabilidad",
    texto: (
      <>
        <p>
          {LEGAL.nombreFantasia} procura que la información publicada sea veraz y se encuentre actualizada, pero no garantiza
          la disponibilidad ininterrumpida del Sitio ni la ausencia de errores técnicos. Podrá suspender temporariamente el
          acceso por razones de mantenimiento o de seguridad.
        </p>
        <p>
          Ninguna disposición de estos Términos podrá interpretarse como renuncia o restricción de los derechos del consumidor,
          ni como limitación de la responsabilidad que corresponda a {LEGAL.nombreFantasia} por daños, conforme a los artículos
          37 y 40 de la Ley N°&nbsp;24.240.
        </p>
      </>
    ),
  },
  {
    id: "datos-personales",
    titulo: "Datos personales",
    texto: (
      <p>
        El tratamiento de los datos personales del Usuario se rige por la{" "}
        <LinkLegal href="/privacidad">Política de Privacidad</LinkLegal>, que integra los presentes Términos.
      </p>
    ),
  },
  {
    id: "reclamos",
    titulo: "Consultas y reclamos",
    texto: (
      <p>
        El Usuario podrá dirigir sus consultas y reclamos a{" "}
        <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal> o al domicilio indicado en la cláusula 1. Podrá,
        asimismo, iniciar un reclamo gratuito ante la autoridad de aplicación mediante la{" "}
        <LinkLegal href="https://www.argentina.gob.ar/servicio/iniciar-un-reclamo-ante-defensa-del-consumidor">
          Ventanilla Federal Única de Defensa del Consumidor
        </LinkLegal>
        .
      </p>
    ),
  },
  {
    id: "ley-aplicable",
    titulo: "Ley aplicable y jurisdicción",
    texto: (
      <p>
        Los presentes Términos se rigen por las leyes de la República Argentina. Toda controversia será sometida a los
        tribunales que resulten competentes según las normas de protección del consumidor y el artículo 1109 del Código Civil y
        Comercial de la Nación, sin que estos Términos importen prórroga de jurisdicción alguna.
      </p>
    ),
  },
  {
    id: "modificaciones",
    titulo: "Modificaciones",
    texto: (
      <p>
        {LEGAL.nombreFantasia} podrá modificar los presentes Términos. La versión vigente será la publicada en el Sitio, con
        indicación de la fecha de su última actualización. Las modificaciones regirán para lo sucesivo y no afectarán reservas
        confirmadas ni derechos adquiridos con anterioridad.
      </p>
    ),
  },
];

export default function TerminosPage() {
  return (
    <PaginaLegal
      titulo="Términos y condiciones"
      resumen={
        <p>
          En pocas palabras: el sitio es informativo y no cobra nada, los precios y las promociones valen como están
          publicados, y una reserva queda firme cuando la confirmamos. Este resumen es orientativo; rigen las cláusulas que
          siguen.
        </p>
      }
      actualizado={LEGAL.terminos}
      secciones={SECCIONES}
      otra={{ href: "/privacidad", texto: "Leer la política de privacidad" }}
    />
  );
}
