// src/lib/horarios.ts
// Convierte los horarios del panel ("Lunes a jueves", "8:30 a 00:30") en una
// semana de 7 días. Funciones puras: las usan el servidor y el navegador.

export interface FranjaHoraria {
  dias: string;
  horario: string;
}

export interface DiaHorario {
  /** "lunes" */
  dia: string;
  /** "8:30 a 00:30", o null si ese día no abre. */
  horario: string | null;
}

/** En el orden de Date.getUTCDay(): 0 es domingo. */
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;

const sinTildes = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const CLAVES = DIAS.map((d) => sinTildes(d).slice(0, 3)); // dom, lun, mar…
const NOMBRE_DIA = /^(dom(ingos?)?|lun(es)?|mar(tes)?|mie(rcoles)?|jue(ves)?|vie(rnes)?|sab(ados?)?)$/;

/** "Lunes a jueves" → [1,2,3,4]. Devuelve null si no entiende el texto. */
function leerDias(texto: string): number[] | null {
  const palabras = sinTildes(texto).replace(/[.,/&-]/g, (c) => (c === "-" ? " a " : c === "." ? " " : " y ")).split(/\s+/).filter(Boolean);
  if (palabras.join(" ") === "todos los dias") return [0, 1, 2, 3, 4, 5, 6];

  const dias: number[] = [];
  let rango = false;
  for (const p of palabras) {
    if (p === "a" || p === "al") {
      if (!dias.length) return null;
      rango = true;
    } else if (NOMBRE_DIA.test(p)) {
      const dia = CLAVES.indexOf(p.slice(0, 3));
      // Un rango puede dar la vuelta a la semana: "viernes a lunes".
      if (rango) for (let d = (dias[dias.length - 1] + 1) % 7; d !== dia; d = (d + 1) % 7) dias.push(d);
      dias.push(dia);
      rango = false;
    } else if (!["y", "e", "de", "los"].includes(p)) {
      return null;
    }
  }
  return dias.length && !rango ? dias : null;
}

/**
 * Los 7 días, de domingo a sábado. Devuelve null si no hay horarios o si alguna
 * fila no se entiende ("Feriados"): mejor no mostrar nada que un horario errado.
 */
export function semanaDeHorarios(franjas: FranjaHoraria[]): DiaHorario[] | null {
  if (!franjas.length) return null;
  const semana: DiaHorario[] = DIAS.map((dia) => ({ dia, horario: null }));
  for (const { dias, horario } of franjas) {
    const indices = leerDias(dias);
    if (!indices) return null;
    for (const i of new Set(indices)) {
      semana[i].horario = semana[i].horario ? `${semana[i].horario} y ${horario}` : horario;
    }
  }
  return semana;
}

/**
 * Día de la semana en Argentina (0 = domingo). Hasta las 4 de la mañana sigue
 * siendo "hoy" la noche anterior, porque el bar cierra después de medianoche.
 */
export function diaComercialAR(ahora: Date = new Date()): number {
  const HORAS_A_RESTAR = 3 + 4; // UTC-3, más el corte de las 4
  return new Date(ahora.getTime() - HORAS_A_RESTAR * 3_600_000).getUTCDay();
}
