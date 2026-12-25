// scripts/db/bajar-archivos.mjs
// Baja los archivos públicos de Storage a <carpeta>/archivos/. Lo llama backup.sh.
// Los buckets privados (anniv-photos) se saltean y se avisa: no son parte del sitio.
import { createWriteStream } from "node:fs";
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const dir = process.argv[2];
const conexion = new URL(process.env.URL);
// En el pooler el usuario es "postgres.<ref del proyecto>".
const ref = conexion.username.split(".")[1];
const base = process.env.BTM_STORAGE_URL ?? `https://${ref}.supabase.co`;

const todos = (await readFile(path.join(dir, "archivos.jsonl"), "utf8"))
  .split("\n").filter(Boolean).map((l) => JSON.parse(l));
const lista = todos.filter((a) => a.publico);
const salteados = {};
for (const a of todos) if (!a.publico) salteados[a.bucket] = (salteados[a.bucket] ?? 0) + 1;
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(`Archivos: ${lista.length} (${mb(lista.reduce((t, a) => t + a.bytes, 0))})`);
for (const [bucket, n] of Object.entries(salteados)) console.log(`Salteados: ${n} de "${bucket}" (bucket privado)`);

const raiz = path.resolve(dir, "archivos");
const fallas = [];
for (const { bucket, nombre, bytes } of lista) {
  const id = `${bucket}/${nombre}`;
  try {
    const destino = path.resolve(raiz, bucket, nombre);
    // Un nombre con ".." no puede escribir fuera de la carpeta del backup.
    if (!destino.startsWith(raiz + path.sep)) throw new Error("nombre no válido");
    const ruta = [bucket, ...nombre.split("/")].map(encodeURIComponent).join("/");
    const res = await fetch(`${base}/storage/v1/object/public/${ruta}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await mkdir(path.dirname(destino), { recursive: true });
    await pipeline(Readable.fromWeb(res.body), createWriteStream(destino));
    const real = (await stat(destino)).size;
    if (bytes && real !== bytes) throw new Error(`llegó cortado (${real} de ${bytes} bytes)`);
  } catch (e) {
    fallas.push(`${id}: ${e.message}`);
  }
}
if (fallas.length) {
  console.error(`No se pudieron bajar ${fallas.length}:\n  ${fallas.join("\n  ")}`);
  process.exit(1);
}
console.log("Archivos bajados completos.");
