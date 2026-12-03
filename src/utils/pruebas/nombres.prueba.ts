import { nombreLegible } from '../nombres';

describe('nombres de la EMT con mayúscula inicial', () => {
  it.each([
    ['EMBAJADORES - PLAZA CASTILLA', 'Embajadores - Plaza Castilla'],
    ['ESTACION DE ATOCHA - MONCLOA', 'Estacion de Atocha - Moncloa'],
    ['PLAZA CRISTO REY - PROSPERIDAD', 'Plaza Cristo Rey - Prosperidad'],
    ['SOL-SEVILLA', 'Sol-Sevilla'],
    ['PIO XII', 'Pio XII'],
    ['AEROPUERTO T4', 'Aeropuerto T4'],
    ['PUERTA DE TOLEDO - ARGÜELLES', 'Puerta de Toledo - Argüelles'],
    ['DE LA VEGA', 'De la Vega'],
    ['MONCLOA - DE LA VEGA', 'Moncloa - De la Vega'],
    ['VIRGEN CORTIJO', 'Virgen Cortijo'],
  ])('%s → %s', (entrada, salida) => {
    expect(nombreLegible(entrada)).toBe(salida);
  });

  it('lo que ya viene escrito con minúsculas no se toca', () => {
    expect(nombreLegible('Estación de Atocha')).toBe('Estación de Atocha');
  });

  it('no confunde una palabra con un número romano', () => {
    expect(nombreLegible('CIVIL')).toBe('Civil');
    expect(nombreLegible('MIL')).toBe('Mil');
  });
});
