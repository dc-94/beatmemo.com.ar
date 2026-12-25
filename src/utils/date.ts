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

export function isToday(dateString: string): boolean {
  const showDate = new Date(dateString);
  const today = new Date();

  return (
    showDate.getDate() === today.getDate() &&
    showDate.getMonth() === today.getMonth() &&
    showDate.getFullYear() === today.getFullYear()
  );
}
