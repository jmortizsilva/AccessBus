# Revisión visual del 2026-12-03

Primera revisión visual de AccessBus, hecha como la de EasyWeather: las capturas las saca el
ordenador y nadie tiene que mirar la pantalla.

**Con qué**: simulador iPhone 18 Pro Max con iOS 27.2 (440 × 956 puntos) y la build de desarrollo
local del commit `30d156d`. La ubicación está fijada en la Puerta del Sol y el modo es oscuro, que
es el único que tiene la app. Para navegar se usó el puente (`src/desarrollo/navegacion.ts`), y
`herramientas/tanda-simulador.sh` sacó las capturas de `docs/pantallas.txt`.

**Tamaños**, comprobados con el servicio `entorno` antes de cada tanda:

- `large`: 1, el de serie;
- `extra-extra-extra-large`: 1,353, el mayor sin entrar en los de accesibilidad;
- `accessibility-extra-large`: 2,643;
- `accessibility-extra-extra-extra-large`: 3,571, el máximo.

**Qué no se ha visto**:

- Lo que queda por debajo de la primera pantalla de cada vista. Aquí no hay captura de página
  entera, porque no lleva `react-native-view-shot`.
- El resultado de una ruta A→B.
- Inicio con favoritos o con un viaje en curso.
- Los estados de carga y de error.
- **Nada de VoiceOver.** Esto es solo lo que se ve.

---

## Lo que está roto

Ordenado por gravedad: primero lo que esconde información, después lo que la hace ilegible y al
final lo que solo estorba.

### 1. Las insignias de las líneas 001 y 002 no se leen

El color del texto de la insignia lo elige `textoParaFondo` (`src/services/emt.ts:406`), con una
fórmula de brillo que no es la de WCAG. Con el cian de la EMT (`#00aecf`, líneas 001 y 002) elige
el blanco, que se queda en **2,64:1**. En negro serían 7,96:1. Los cinco colores que usa hoy la EMT,
calculados:

| Color | Líneas | Texto elegido | Contraste | El mejor |
|---|---|---|---|---|
| `#0072ce` | 197 | blanco | 4,89:1 | blanco |
| `#050505` | 32 | blanco | 20,38:1 | blanco |
| `#7bb7e8` | 6 | negro | 9,78:1 | negro |
| `#00aecf` | 2 | **blanco** | **2,64:1** | negro, 7,96:1 |
| `#f1dd38` | 1 | negro | 15,14:1 | negro |

El arreglo es elegir el que dé más contraste calculado. Es lógica pura y se puede probar.

### 2. Se pierde información recortada

- **Lista de líneas** (`LineasListScreen.tsx`):
  - La descripción tiene `numberOfLines={2}`. Con 2,643 ya sale «ESTACION DE ATOCHA - MO…»: se
    pierde el destino, que es lo que diferencia una línea de otra.
  - La insignia tiene una altura fija de 46 puntos (`height: 46`, línea 138). Con 3,571 el número
    se corta por la mitad: de «001» solo se ve la parte de arriba.
- **Recorrido de una línea** (`LineaParadasScreen.tsx:408`): los enlaces de cada parada tienen
  `numberOfLines={2}`. Con la letra de serie ya llenan las dos líneas en paradas como
  Prado-Atocha, así que con letra grande se cortan los enlaces del final.
- **Recorrido de una línea**: el círculo con el número de orden mide 30 × 30 fijos (líneas 483 y
  484). Por el código, el número no cabrá con letra grande. No lo he podido ver en la captura,
  porque queda por debajo de la primera pantalla.

### 3. Palabras partidas por la mitad

Pasa cuando una palabra no cabe en el ancho y el texto no puede pasar a otra línea:

- **Parada**: «Actualizar» y «Favorito» comparten fila (`actionsRow`, `ParadaScreen.tsx:314`).
  - Con 2,643 sale «Actualiza / r».
  - Con 3,571, «Actuali / zar» y «Favorit / o».
  - Con letra grande deberían ir uno debajo del otro.
- **Títulos con palabras largas en mayúsculas**:
  - en el recorrido de la 27, «EMBAJADORE / S» con 2,643 y «EMBAJAD / ORES» con 3,571;
  - en Ajustes, con 3,571, el título grande sale «Ajuste / s».
  - En estos casos no hay mucho que hacer con el tamaño: el texto que viene en mayúsculas de la
    EMT se podría pasar a mayúscula inicial, que ocupa menos y se lee mejor.

### 4. Los campos de búsqueda no crecen con la letra

En Buscar y en Planificar ruta, el texto de ejemplo del campo:

- crece algo con 1,353;
- **encoge** con los tamaños de accesibilidad, hasta quedarse más pequeño que con la letra de
  serie;
- con 1,353 se corta: «Nombre de parada o de calle, o núm…».

Es el mismo fallo que el de EasyWeather del 10 de octubre. iOS reduce el texto de ejemplo para que
quepa en una línea. No he podido comprobar si al escribir pasa lo mismo, porque desde el simulador
no puedo escribir.

---

## Lo que está bien

- **Las pantallas se desplazan enteras**: Parada y Recorrido tienen la cabecera dentro del
  `ScrollView`. Con 3,571 la cabecera ocupa la primera pantalla, pero se puede bajar. En EasyWeather
  era el fallo más grave, y aquí no está.
- **Inicio, Tu viaje y Ajustes** pasan de línea sin perder nada, salvo el título de Ajustes, que
  está en el punto 3.
- **El contraste del resto**, calculado con los colores de `src/theme.ts`:

  | Qué | Contraste |
  |---|---|
  | Texto sobre el fondo | 15,94:1 |
  | Texto apagado sobre el fondo | 9,34:1 |
  | Texto apagado sobre una tarjeta | 8,21:1 |
  | Azul de los tiempos sobre el fondo | 6,89:1 |
  | Azul de los tiempos sobre una tarjeta | 6,06:1 |
  | Texto de los botones azules | 6,58:1 |

  Todos pasan AA y casi todos AAA.
- **La cabecera nativa** («Atrás», el título de la pantalla) no crece. Así se comporta iOS y no lo
  decide la app.

## Capturas

En `docs/capturas/`, que Git no guarda. Para repetirlas, ver la cabecera de
`herramientas/tanda-simulador.sh`.

---

## Arreglado el mismo día

Comprobado con una segunda tanda de las cinco pantallas afectadas, con los cuatro tamaños.

1. **Insignias**: el número se elige por contraste calculado (`src/utils/colores.ts`, con prueba).
   La 001 y la 002 llevan ahora el número en negro, 7,96:1. El fondo sigue siendo el color que da
   la EMT. La pantalla lo calcula al pintar, así que también vale para una lista guardada.
2. **Recortes**: la descripción de las líneas y los enlaces de cada parada ya no tienen límite de
   líneas. La insignia y el círculo de orden tienen tamaños mínimos y no fijos.
3. **Parada**: desde una escala de 1,3, «Actualizar» y «Favorito» van uno debajo del otro.
4. **Nombres de la EMT**: pasan a mayúscula inicial (`src/utils/nombres.ts`, con prueba), tanto en
   las líneas como en el destino de las llegadas. La lista de líneas guardada cambia de clave
   (`busmadrid.lineas.v2`) para que no siga en mayúsculas hasta siete días.
5. **Campos de búsqueda**: el texto de ejemplo es más corto: «Parada o calle», «Parada, calle o
   dirección» y «Número o destino». En Buscar y en Líneas ya crece con la letra.

**Lo que queda:**

- **«Embajadores» se sigue partiendo con 3,571**: una sola palabra no cabe en el ancho con el
  tamaño máximo. Con 2,643 ya cabe.
- **«Parada, calle o dirección» todavía encoge con 3,571**, aunque menos que antes.
- **La EMT escribe los nombres sin tildes** («Estacion de Atocha»). En mayúsculas se notaba menos.
  El índice de red (`src/data/red.json`) sí tiene los nombres de las paradas con tilde, pero no
  sirve para las cabeceras de las líneas.
