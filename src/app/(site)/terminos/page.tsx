// src/app/(site)/terminos/page.tsx
// Base legal de cada punto: Ley 24.240 (arts. 4, 7, 8, 10 bis, 37) y Código Civil
// y Comercial (art. 1109). Si cambia un texto, cambiar también LEGAL.terminos en config.ts.
import { metadataPagina } from "@/lib/metadata";
import { whatsappLink, LEGAL } from "@/lib/config";
import PaginaLegal, { LinkLegal, type SeccionLegal } from "@/components/shared/PaginaLegal";

export const metadata = metadataPagina({
  ruta: "/terminos",
  titulo: "Términos y condiciones",
  descripcion: "Cómo funcionan los precios, las promociones, los shows y las reservas que publica Beatmemo en su sitio.",
  imagen: "/og/default.jpg",
});

const SECCIONES: SeccionLegal[] = [
  {
    id: "quienes-somos",
    titulo: "Quiénes somos",
    texto: (
      <p>
        Este sitio es de {LEGAL.razonSocial}, CUIT {LEGAL.cuit}, con local en {LEGAL.direccion}, {LEGAL.ciudad}.
        Cuando decimos {LEGAL.nombreFantasia}, hablamos del pub, el museo y el Rooftop.
      </p>
    ),
  },
  {
    id: "para-que-sirve",
    titulo: "Para qué sirve el sitio",
    texto: (
      <>
        <p>
          Acá mostramos la carta, los shows, el museo, el Rooftop y las promociones, y te damos una forma rápida de
          escribirnos. No vendemos ni cobramos nada a través del sitio.
        </p>
        <p>Podés usarlo libremente. Solo te pedimos que no intentes dañarlo, sobrecargarlo ni entrar a las partes privadas.</p>
      </>
    ),
  },
  {
    id: "precios",
    titulo: "Precios y promociones",
    texto: (
      <>
        <p>
          Lo que publicamos nos obliga mientras esté publicado, con las fechas, los días y las condiciones que se indican
          en cada caso. Así lo establecen los artículos 7 y 8 de la{" "}
          <LinkLegal href="https://www.argentina.gob.ar/normativa/nacional/norma-638/actualizacion">
            Ley 24.240 de Defensa del Consumidor
          </LinkLegal>
          .
        </p>
        <p>
          Los precios pueden cambiar hacia adelante. Si ves una diferencia entre el sitio y lo que te cobran, avisanos en
          el momento y lo resolvemos.
        </p>
        <p>
          En las promociones de bancos y billeteras, el reintegro, el tope y las fechas los define cada entidad. Conviene
          revisar sus condiciones antes de pagar.
        </p>
      </>
    ),
  },
  {
    id: "shows",
    titulo: "Shows y eventos",
    texto: (
      <p>
        La programación puede cambiar por motivos ajenos a nosotros, como la salud de un artista o el clima. Si un show se
        reprograma o se cancela, lo actualizamos en la agenda. Si ya habías pagado, conservás todos los derechos que te da
        la ley, incluida la devolución.
      </p>
    ),
  },
  {
    id: "reservas",
    titulo: "Reservas",
    texto: (
      <>
        <p>
          Las mesas y los eventos del Rooftop se piden por WhatsApp. La reserva queda firme cuando te la confirmamos por
          ese mismo medio.
        </p>
        <p>
          Las visitas de escuelas se agendan con Calendly, que te manda la confirmación por correo. Si necesitás cambiar o
          cancelar, escribinos.
        </p>
      </>
    ),
  },
  {
    id: "contenidos",
    titulo: "Fotos, textos y marcas",
    texto: (
      <>
        <p>
          Los textos, las fotos, el logo y el diseño son de {LEGAL.nombreFantasia} o los usamos con permiso. Podés
          compartirlos enlazando al sitio. Para usarlos de otra manera, pedinos autorización.
        </p>
        <p>Las marcas y los nombres de terceros que aparecen en el sitio son de sus titulares.</p>
      </>
    ),
  },
  {
    id: "responsabilidad",
    titulo: "Hasta dónde respondemos",
    texto: (
      <>
        <p>
          Revisamos lo que publicamos, pero el sitio puede tener errores o quedar un rato fuera de servicio. Tampoco
          controlamos los servicios de otras empresas a los que enlazamos, como WhatsApp, Calendly, Instagram o Google.
        </p>
        <p>Nada de lo que dice esta página limita los derechos que tenés como consumidor.</p>
      </>
    ),
  },
  {
    id: "reclamos",
    titulo: "Reclamos y ley aplicable",
    texto: (
      <>
        <p>
          Si algo salió mal, escribinos por <LinkLegal href={whatsappLink()}>WhatsApp</LinkLegal> o a{" "}
          <LinkLegal href={`mailto:${LEGAL.email}`}>{LEGAL.email}</LinkLegal>. También podés iniciar un reclamo gratuito
          en{" "}
          <LinkLegal href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario">
            Defensa del Consumidor
          </LinkLegal>
          .
        </p>
        <p>
          Se aplican las leyes argentinas. Si hay un conflicto, intervienen los tribunales que correspondan según la ley:
          no te pedimos que renuncies a ninguno.
        </p>
      </>
    ),
  },
  {
    id: "cambios",
    titulo: "Cambios en estos términos",
    texto: <p>Si los modificamos, vas a ver la nueva fecha al principio de esta página. Los cambios valen desde ese día.</p>,
  },
];

export default function TerminosPage() {
  return (
    <PaginaLegal
      titulo="Términos y condiciones"
      resumen={
        <p>
          El sitio es para informarte y para que nos escribas. Los precios y las promociones valen como están publicados, y
          las reservas quedan firmes cuando te las confirmamos.
        </p>
      }
      actualizado={LEGAL.terminos}
      secciones={SECCIONES}
      otra={{ href: "/privacidad", texto: "Leer la política de privacidad" }}
    />
  );
}
