// src/app/admin/(dashboard)/pub/page.tsx
// Esta pantalla se unificó en Contenido web: cada sección del Pub tiene sus platos, fotos y etiquetas.
// Redirige (temporal, 307) para no romper marcadores ni links viejos.
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/contenido?grupo=pub");
}
