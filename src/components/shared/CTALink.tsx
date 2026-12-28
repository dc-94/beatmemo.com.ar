// src/components/shared/CTALink.tsx
import Link from "next/link";

// Resuelve el CTA editable: interno (/algo) usa <Link> (navegación SPA),
// externo (https://) usa <a> con seguridad. El estilo es el mismo.
export default function CTALink({ href, texto }: { href: string; texto: string }) {
  const esExterno = href.startsWith("https://");
  const cls =
    "bg-brand-gold text-black px-7 py-3 font-medium text-lg hover:bg-gold-claro transition-colors inline-block";

  if (esExterno) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {texto}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {texto}
    </Link>
  );
}