/**
 * Cómo navega el puente en ESTA app, que usa React Navigation y no Expo Router.
 *
 * El servicio `navegar` que trae `comun/` llama a `router.navigate` de Expo Router. Aquí se
 * navega con la referencia del contenedor (`refNavegacion`), que React Navigation deja usar
 * desde fuera de los componentes, así que no hace falta inyectar nada desde la raíz.
 *
 * Las rutas que entiende, con o sin barra delante y sin distinguir mayúsculas:
 *
 *   Inicio · Lineas · Buscar · Ajustes        la pestaña, en su primera pantalla
 *   Inicio/Viaje · Buscar/RutaAB               una pantalla sin datos
 *   <pestaña>/parada/72                        el detalle de una parada (del índice de red)
 *   <pestaña>/linea/27  ·  <pestaña>/linea/27/2 el recorrido de una línea, en un sentido
 */

import { createNavigationContainerRef } from '@react-navigation/native';

import { paradaDelIndice } from '../data/red';
import { TabParamList } from '../navigation/types';
import { getLineas } from '../services/emt';
import { Linea } from '../types';

export const refNavegacion = createNavigationContainerRef<TabParamList>();

const PESTANAS = ['Inicio', 'Lineas', 'Buscar', 'Ajustes'] as const;
type Pestana = (typeof PESTANAS)[number];

const PRIMERA: Record<Pestana, string | undefined> = {
  Inicio: 'InicioHome',
  Lineas: 'LineasList',
  Buscar: 'BuscarHome',
  Ajustes: undefined,
};

// Pantallas sin datos de entrada, por pestaña.
const SUELTAS: Partial<Record<Pestana, string[]>> = {
  Inicio: ['Viaje'],
  Buscar: ['RutaAB'],
};

export type Destino =
  | { pestana: Pestana; pantalla?: string }
  | { pestana: Pestana; parada: string }
  | { pestana: Pestana; linea: string; sentido: 1 | 2 };

const AYUDA =
  'Rutas: Inicio, Lineas, Buscar, Ajustes; Inicio/Viaje, Buscar/RutaAB; ' +
  '<pestaña>/parada/<número>; <pestaña>/linea/<línea>[/1|2]';

/** Lógica pura: qué pide una ruta. Lanza con la lista de rutas si no la entiende. */
export function interpretarRuta(ruta: string | undefined): Destino {
  if (!ruta) {
    throw new Error(`Falta "ruta". ${AYUDA}`);
  }
  const partes = ruta.replace(/^\/+|\/+$/g, '').split('/');
  const pestana = PESTANAS.find((p) => p.toLowerCase() === partes[0]?.toLowerCase());
  if (!pestana) {
    throw new Error(`No existe la pestaña "${partes[0]}". ${AYUDA}`);
  }
  const resto = partes.slice(1);
  if (resto.length === 0) {
    return { pestana };
  }
  // Ajustes es una pantalla sola, sin pila: no se puede abrir nada encima.
  if (pestana === 'Ajustes') {
    throw new Error(`Ajustes no tiene pantallas dentro. ${AYUDA}`);
  }
  const [tipo, valor, sentido] = resto;
  if (tipo.toLowerCase() === 'parada' && valor) {
    return { pestana, parada: valor };
  }
  if (tipo.toLowerCase() === 'linea' && valor) {
    if (sentido !== undefined && sentido !== '1' && sentido !== '2') {
      throw new Error(`El sentido es 1 o 2, no "${sentido}"`);
    }
    return { pestana, linea: valor, sentido: sentido === '2' ? 2 : 1 };
  }
  const suelta = SUELTAS[pestana]?.find((p) => p.toLowerCase() === tipo.toLowerCase());
  if (suelta && resto.length === 1) {
    return { pestana, pantalla: suelta };
  }
  throw new Error(`No entiendo "${ruta}". ${AYUDA}`);
}

// Las pantallas de dentro de una pestaña no están en TabParamList; los parámetros anidados
// se pasan sin tipo, como dice la documentación de React Navigation para navegar a una
// pantalla de otro navegador.
function ir(pestana: Pestana, pantalla?: string, params?: object): void {
  const nav = refNavegacion as unknown as {
    navigate: (nombre: string, params?: object) => void;
  };
  nav.navigate(pestana, pantalla ? { screen: pantalla, params } : undefined);
}

export async function navegarPorPuente(ruta: string | undefined): Promise<{ ruta: string }> {
  const destino = interpretarRuta(ruta);
  if (!refNavegacion.isReady()) {
    throw new Error('La navegación todavía no está lista');
  }
  if ('parada' in destino) {
    const parada = paradaDelIndice(destino.parada);
    if (!parada) throw new Error(`La parada ${destino.parada} no está en el índice de red`);
    ir(destino.pestana, 'Parada', { parada });
  } else if ('linea' in destino) {
    const lineas: Linea[] = await getLineas();
    const linea = lineas.find((l) => l.lin.toUpperCase() === destino.linea.toUpperCase());
    if (!linea) throw new Error(`No existe la línea "${destino.linea}"`);
    ir(destino.pestana, 'LineaParadas', { linea, sentido: destino.sentido });
  } else {
    ir(destino.pestana, destino.pantalla ?? PRIMERA[destino.pestana]);
  }
  return { ruta: ruta ?? '' };
}

export function volverPorPuente(): { vuelto: boolean; aviso?: string } {
  if (!refNavegacion.isReady() || !refNavegacion.canGoBack()) {
    return { vuelto: false, aviso: 'Ya está en la primera pantalla de la pestaña' };
  }
  refNavegacion.goBack();
  return { vuelto: true };
}
