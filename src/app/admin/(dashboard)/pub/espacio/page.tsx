// src/app/admin/(dashboard)/pub/espacio/page.tsx
// Esta pantalla se unificó en Contenido web: las fotos están en Pub › Nuestro espacio.
// Redirige (temporal, 307) para no romper marcadores ni links viejos.
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/contenido?grupo=pub&seccion=pub_espacio&vista=contenido");
}
