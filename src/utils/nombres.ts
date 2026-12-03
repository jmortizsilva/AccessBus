// La EMT da los nombres de línea y los destinos en mayúsculas («EMBAJADORES - PLAZA CASTILLA»).
// En mayúsculas ocupan más y, con letra grande, una palabra larga no cabe y se parte por la
// mitad («EMBAJADORE / S», revisión del 2026-12-03). Se pasan a mayúscula inicial.

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'a', 'al', 'en']);
// Números romanos (Pío XII, Felipe II): se quedan en mayúsculas.
const ROMANO = /^(?=[IVXLC]{2,}$)C{0,3}(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

function palabra(p: string, primera: boolean): string {
  if (!p) return p;
  const mayus = p.toUpperCase();
  // Con cifras («T4», «C03», «M-30») o romana, tal cual.
  if (/\d/.test(p) || ROMANO.test(mayus)) return mayus;
  const minus = p.toLocaleLowerCase('es');
  if (!primera && MINUSCULAS.has(minus)) return minus;
  return minus.charAt(0).toLocaleUpperCase('es') + minus.slice(1);
}

/** «ESTACION DE ATOCHA - MONCLOA» → «Estacion de Atocha - Moncloa». Si ya trae minúsculas, igual. */
export function nombreLegible(texto: string): string {
  if (/\p{Ll}/u.test(texto)) return texto;
  let primera = true;
  // Se parte conservando los separadores (espacios, guiones, barras, paréntesis, puntos).
  return texto
    .split(/([\s\-/().,]+)/)
    .map((trozo) => {
      if (/^[\s\-/().,]*$/.test(trozo)) {
        // Tras un guion o un paréntesis empieza otro nombre: «MONCLOA - DE LA VEGA».
        if (/[-/(]/.test(trozo)) primera = true;
        return trozo;
      }
      const r = palabra(trozo, primera);
      primera = false;
      return r;
    })
    .join('');
}
