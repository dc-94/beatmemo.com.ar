// src/lib/utils.ts

/**
 * Transforma una URL de Cloudinary original en una versión optimizada.
 * Centralizamos esto aquí para cambiar los tamaños en un solo lugar.
 */
export const getOptimizedImageUrl = (url: string, width = 600, height = 400) => {
  if (!url || typeof url !== 'string') return "";
  
  // Si la URL ya contiene transformaciones, evitamos re-transformarla
  if (url.includes('/upload/c_fill')) return url;

  // Insertamos las transformaciones de forma segura
  const transformation = `c_fill,w_${width},h_${height},g_auto,q_auto,f_auto`;
  return url.replace('/upload/', `/upload/${transformation}/`);
};

/**
 * "Menú Ejecutivo" → "menu-ejecutivo". Primero separa la letra de su acento: si
 * no, la letra entera se perdía ("men-ejecutivo").
 */
export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
