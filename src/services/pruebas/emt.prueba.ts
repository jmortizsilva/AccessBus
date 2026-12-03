import { errorDelServidor } from '../emt';

describe('respuestas del servidor de AccessBus', () => {
  it('una respuesta buena no es un error', () => {
    expect(errorDelServidor(200)).toBeUndefined();
  });

  it('502 es que la EMT no contesta al servidor', () => {
    expect(errorDelServidor(502)).toBe('El servicio de EMT no responde');
  });

  // 401 (clave mala), 404 (consulta no permitida), 429 (límite), 503 (servidor sin
  // configurar): no se leen como datos vacíos, que harían creer que no hay autobuses.
  it.each([401, 404, 429, 503])('%i es un error con su código', (status) => {
    expect(errorDelServidor(status)).toBe(
      `No se pudo consultar el servicio de EMT (error ${status})`,
    );
  });
});
