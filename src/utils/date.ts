// src/utils/date.ts

/**
 * Fecha y hora de Argentina en 24 h: "17/12/2026, 23:12:08"
 */
export function fechaHoraAR(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    hourCycle: "h23",
  });
}

/** Para un campo de fecha y hora: "2026-12-31T23:00", en hora argentina. */
export function campoFechaHoraAR(iso: string): string {
  return new Date(iso).toLocaleString("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" }).slice(0, 16).replace(" ", "T");
}

/** Fecha de hoy en Argentina: "2026-12-31". El servidor corre en UTC, 3 h adelante. */
export function hoyAR(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
}

export interface Mes {
  anio: number;
  /** 1 a 12. */
  mes: number;
  /** "enero" */
  nombre: string;
}

/** Mes en curso en Argentina, o el que está a `desplazar` meses (1 = el que viene). */
export function mesAR(desplazar = 0): Mes {
  const [anio, mes] = hoyAR().split("-").map(Number);
  const d = new Date(Date.UTC(anio, mes - 1 + desplazar, 1));
  return {
    anio: d.getUTCFullYear(),
    mes: d.getUTCMonth() + 1,
    nombre: d.toLocaleString("es-AR", { month: "long", timeZone: "UTC" }),
  };
}

/**
 * Momento exacto de un evento. El "-03:00" es la hora argentina: sin él, el
 * servidor (UTC) leía las 21:00 como 18:00 y así lo veía Google.
 */
export function fechaEvento(fecha: string, hora: string): Date {
  return new Date(`${fecha}T${hora}-03:00`);
}

export function isToday(dateString: string): boolean {
  const showDate = new Date(dateString);
  const today = new Date();

  return (
    showDate.getDate() === today.getDate() &&
    showDate.getMonth() === today.getMonth() &&
    showDate.getFullYear() === today.getFullYear()
  );
}
