// src/app/admin/(dashboard)/pub/destacados/page.tsx
// Esta pantalla se unificó en Contenido web: los destacados están en Home › Bloque Pub.
// Redirige (temporal, 307) para no romper marcadores ni links viejos.
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/contenido?grupo=home&seccion=home_pub&vista=contenido");
}
