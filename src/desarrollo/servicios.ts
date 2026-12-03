/**
 * Lo que el puente sabe hacer en esta app.
 *
 * Vive aparte de `puente.ts` a propósito: la fontanería no tiene por qué
 * conocer las funcionalidades, y añadir un servicio nuevo no debería obligar a
 * tocar la conexión.
 *
 * Los de aquí son los comunes a cualquier app. Los propios de cada proyecto
 * (volcar el estado de la sesión, leer lo guardado en disco, vaciar un
 * historial…) se añaden debajo, siguiendo las reglas de README.md, «Añadir un
 * servicio».
 */

import Constants from 'expo-constants';
import { Appearance, DevSettings, Dimensions, PixelRatio } from 'react-native';

import { ejecutarAccion, listarAcciones } from './automatizacion';
import { leerMedidas } from './medidas';
import { navegarPorPuente, volverPorPuente } from './navegacion';
import { registrarServicio } from './puente';
import { leerRastro, limpiarRastro } from './rastro';

export function registrarServiciosDeDesarrollo(): void {
  /*
   * Captura: en esta app no se instala react-native-view-shot (es nativo y obligaría a una
   * build nueva). Las capturas se hacen en el simulador, desde el Mac, con
   * `xcrun simctl io booted screenshot`, que además incluye la barra de estado y las pestañas.
   * Ver docs/REVISAR-ACCESIBILIDAD.md.
   */
  registrarServicio('pantalla', () => {
    throw new Error(
      'Esta app no lleva react-native-view-shot: captura con "xcrun simctl io booted screenshot"',
    );
  });

  // Navegación con React Navigation, no con Expo Router: ver navegacion.ts.
  registrarServicio('navegar', (parametros) =>
    navegarPorPuente((parametros as { ruta?: string } | undefined)?.ruta),
  );
  registrarServicio('volver', () => volverPorPuente());

  // Qué se anunció y a dónde se movió el foco, para explicar un fallo de
  // accesibilidad sin que nadie tenga que describir lo que oyó.
  registrarServicio('rastro', () => leerRastro());
  registrarServicio('limpiarRastro', () => {
    limpiarRastro();
    return { limpio: true };
  });

  // Reproducir una secuencia (abrir un diálogo, cancelarlo, abrir otro…) sin
  // tocar el móvil: llama a la misma función que llamaría el botón. Ver
  // automatizacion.ts para qué prueba esto y qué no.
  registrarServicio('acciones', () => listarAcciones());
  registrarServicio('accion', (parametros) => {
    const nombre = (parametros as { nombre?: string } | undefined)?.nombre;
    if (!nombre) throw new Error('Falta "nombre" en los parámetros');
    return ejecutarAccion(nombre);
  });

  // Qué está pasando en el aparato: escala de letra, ventana, tema. Nacio diagnosticando por qué
  // unas pantallas se rompían con la letra grande, deduciendo el multiplicador a ojo sobre los
  // píxeles. Preguntarlo cuesta una línea y no se equivoca.
  registrarServicio('entorno', () => {
    const ventana = Dimensions.get('window');
    return {
      escalaDeLetra: PixelRatio.getFontScale(),
      densidad: PixelRatio.get(),
      ventana: { ancho: ventana.width, alto: ventana.height },
      tema: Appearance.getColorScheme(),
      app: Constants.expoConfig?.name,
      hostUri: Constants.expoConfig?.hostUri,
    };
  });

  // Recarga el bundle, como la «r» de Metro. Es lo que distingue un fallo de dibujo de uno de
  // medida, y lo que permite relanzar entre condiciones sin pedirselo a quien tiene el móvil.
  registrarServicio('recargar', () => {
    // Un respiro para que salga la respuesta antes de que el puente se caiga con la recarga.
    setTimeout(() => DevSettings.reload(), 300);
    return { recargando: true };
  });

  // Alturas reales de lo que se haya instrumentado con `anotarMedida`. Una captura dice QUE algo
  // no cabe; esto dice CUÁNTO ocupa cada cosa. Ver medidas.ts.
  registrarServicio('medidas', () => leerMedidas());

  // ---- Los servicios propios de la app van a partir de aquí.
}
