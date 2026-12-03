// Contraste WCAG 2. Se usa para elegir el color del número de las insignias de línea: la EMT
// solo da el color de fondo, y el del texto lo pone la app.

function luminancia(hex: string): number {
  const canales = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canales.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste entre dos colores "RRGGBB" (con o sin #), de 1 a 21. */
export function contraste(a: string, b: string): number {
  const la = luminancia(a.replace('#', ''));
  const lb = luminancia(b.replace('#', ''));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Blanco o negro, el que más contraste dé sobre el fondo. Antes se elegía con una fórmula de
 * brillo (BT.601) que con el cian de las líneas 001 y 002 (#00aecf) daba blanco: 2,64:1, por
 * debajo del mínimo. En negro son 7,96:1 (revisión del 2026-12-03).
 */
export function textoParaFondo(hex: string): string {
  const c = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(c)) {
    return 'FFFFFF';
  }
  return contraste(c, '000000') > contraste(c, 'FFFFFF') ? '000000' : 'FFFFFF';
}
