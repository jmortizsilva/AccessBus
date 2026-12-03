import { interpretarRuta } from '../navegacion';

jest.mock('../../services/emt', () => ({ getLineas: jest.fn() }));

describe('rutas del puente', () => {
  it('una pestaña, con o sin barra y sin distinguir mayúsculas', () => {
    expect(interpretarRuta('Lineas')).toEqual({ pestana: 'Lineas' });
    expect(interpretarRuta('/buscar/')).toEqual({ pestana: 'Buscar' });
  });

  it('pantallas sin datos', () => {
    expect(interpretarRuta('Inicio/Viaje')).toEqual({ pestana: 'Inicio', pantalla: 'Viaje' });
    expect(interpretarRuta('buscar/rutaab')).toEqual({ pestana: 'Buscar', pantalla: 'RutaAB' });
  });

  it('una parada y una línea, con su sentido', () => {
    expect(interpretarRuta('Inicio/parada/72')).toEqual({ pestana: 'Inicio', parada: '72' });
    expect(interpretarRuta('Lineas/linea/001')).toEqual({
      pestana: 'Lineas',
      linea: '001',
      sentido: 1,
    });
    expect(interpretarRuta('Lineas/linea/N1/2')).toMatchObject({ linea: 'N1', sentido: 2 });
  });

  it.each([
    [undefined, /Falta "ruta"/],
    ['Mapa', /No existe la pestaña/],
    ['Ajustes/parada/72', /Ajustes no tiene pantallas/],
    ['Lineas/Viaje', /No entiendo/],
    ['Lineas/linea/27/3', /sentido es 1 o 2/],
  ])('%p no se entiende, y lo dice', (ruta, error) => {
    expect(() => interpretarRuta(ruta)).toThrow(error);
  });
});
