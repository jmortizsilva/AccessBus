import { contraste, textoParaFondo } from '../colores';

describe('el color del número de las insignias', () => {
  it('calcula el contraste como WCAG', () => {
    expect(contraste('000000', 'FFFFFF')).toBeCloseTo(21, 5);
    expect(contraste('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  // Los cinco colores que daba la EMT el 2026-12-03.
  it.each([
    ['0072ce', 'FFFFFF'],
    ['050505', 'FFFFFF'],
    ['7bb7e8', '000000'],
    ['00aecf', '000000'], // 001 y 002: con blanco se quedaba en 2,64:1
    ['f1dd38', '000000'],
  ])('sobre %s, %s', (fondo, texto) => {
    expect(textoParaFondo(fondo)).toBe(texto);
  });

  it('el elegido llega siempre a 4,5:1 con los colores de la EMT', () => {
    for (const fondo of ['0072ce', '050505', '7bb7e8', '00aecf', 'f1dd38']) {
      expect(contraste(fondo, textoParaFondo(fondo))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('con un color que no entiende, blanco', () => {
    expect(textoParaFondo('azul')).toBe('FFFFFF');
  });
});
