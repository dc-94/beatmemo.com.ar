// src/app/admin/(dashboard)/pub/gastronomia/page.tsx
// Esta pantalla se unificó en Contenido web: los platos se editan dentro de cada sección del Pub (Café, Mediodía, La cocina…).
// Redirige (temporal, 307) para no romper marcadores ni links viejos.
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/admin/contenido?grupo=pub");
}
