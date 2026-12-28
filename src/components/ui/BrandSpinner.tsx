// src/components/ui/BrandSpinner.tsx
export default function BrandSpinner() {
  return (
    <div role="status" className="flex min-h-[400px] w-full items-center justify-center bg-brand-black-100 py-24">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-black-300 border-t-brand-gold" />
      <span className="sr-only">Cargando</span>
    </div>
  );
}
