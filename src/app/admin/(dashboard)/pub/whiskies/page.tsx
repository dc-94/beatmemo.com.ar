// src/app/admin/(dashboard)/pub/whiskies/page.tsx
// Esta pantalla se unificó en Contenido web: las etiquetas están en Pub › Colección de whisky.
// Redirige (temporal, 307) para no romper marcadores ni links viejos.
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/contenido?grupo=pub&seccion=pub_whisky&vista=contenido");
}
