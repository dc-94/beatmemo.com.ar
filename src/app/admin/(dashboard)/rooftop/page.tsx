// src/app/admin/(dashboard)/rooftop/page.tsx
import RooftopClient from "@/components/admin/rooftop/RooftopClient";
import { getDatosRooftop } from "@/lib/rooftop-admin";
import { esSeccionRooftop } from "@/lib/rooftop-registro";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function RooftopAdminPage({ searchParams }: { searchParams: SP }) {
  // Un ?seccion= inventado cae en la portada.
  const { seccion: pedida } = await searchParams;
  const seccion = esSeccionRooftop(pedida) ? pedida : "portada";
  return <RooftopClient seccion={seccion} datos={await getDatosRooftop(seccion)} />;
}
