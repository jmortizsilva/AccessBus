# AccessBus (EMT Madrid)

App para consultar los autobuses de la EMT de Madrid: líneas, paradas, paradas cercanas
y tiempos de paso en tiempo real. **React Native + Expo + TypeScript**, pensada para ser
**accesible con VoiceOver**. Datos vía la API oficial de **EMT Madrid MobilityLabs**
(HTTPS). Ver [VIABILIDAD.md](VIABILIDAD.md) para el detalle de la API.

> App **independiente y no oficial**, sin relación con la EMT. Fuente de los datos:
> EMT Madrid MobilityLabs.

## Estado

Esqueleto funcional que **compila y empaqueta** (typecheck + bundle iOS OK). Falta
**enchufar credenciales** y verificar contra la API real.

### Hecho
- Config: nombre "AccessBus", bundle `com.jmortizsilva.busmadrid`, HTTPS (sin excepción
  ATS), tema azul, iconos propios neutros.
- Capa de servicio [`src/services/emt.ts`](src/services/emt.ts): login (modo `passKey`
  o email/password) con gestión y renovación de token, y endpoints de **llegadas en
  tiempo real**, **paradas cercanas** (`arroundxy`), **detalle de parada**, y —con mapeo
  defensivo— líneas y paradas de línea.
- Estado [`src/state/AppContext.tsx`](src/state/AppContext.tsx): favoritos, ubicación,
  radio de búsqueda configurable y cercanas resueltas por la API.
- Pantallas (4 pestañas):
  - **Inicio**: favoritas + cercanas, con banner del **tipo de día de servicio** y
    aviso de **huelga** convocada.
  - **Líneas**: listado con **buscador** (por número o destino), y dentro de cada
    línea sus paradas por sentido más sus **horarios y frecuencias** por tipo de día.
  - **Buscar**: paradas por **nombre de calle** o por número exacto de parada.
  - **Ajustes**: radio de cercanas y versión.
- Detalle de parada (pantalla con atrás nativo de iOS): tiempos en vivo, **avisos
  vigentes**, **líneas que pasan por la parada** y **otras paradas cerca**.

### Accesibilidad (VoiceOver)
- Pestañas nativas reales (`createNativeBottomTabNavigator` de `@react-navigation/bottom-tabs/unstable`, sobre las `Tabs` de `react-native-screens`).
- **Acciones de rotor unificadas** en las listas de paradas: doble toque abre la parada;
  una acción por cada línea consulta y **anuncia su tiempo en vivo**; otra añade o quita
  de favoritos.
- Etiquetas, encabezados y anuncios en español; objetivos táctiles de 44 pt.

### Verificado contra la API real (21/07/2026)
- Login, listado de líneas (236), paradas de línea por sentido, paradas cercanas,
  detalle de parada y llegadas en tiempo real: **todo correcto**.
- Dos ajustes que hicieron falta y ya están aplicados:
  - La API devuelve la etiqueta de línea **con ceros** en unos endpoints ("001") y
    **sin ellos** en las llegadas ("1"): se normaliza para que casen (si no, las
    acciones de rotor no encontrarían el tiempo de la línea).
  - En las paradas de una línea, `dataLine` son **IDs internos**, no etiquetas: se
    traducen con el listado de líneas.

## Credenciales

La app no lleva credenciales de la EMT: pregunta al servidor de AccessBus
(`https://accessbus.jmortiz.es`, repositorio `servidor-accessbus`), que las guarda y
devuelve las respuestas de la EMT tal cual. La app solo lleva la clave con la que se
identifica ante ese servidor, `EXPO_PUBLIC_ACCESSBUS_KEY`, que solo abre las consultas
que hace la app.

Hasta el 3 de diciembre de 2026 las credenciales iban en la app como variables
`EXPO_PUBLIC_EMT_*` y salían en texto plano en el paquete (comprobado con
`expo export`). Por eso no hay modo directo: **ninguna variable `EXPO_PUBLIC_` puede
llevar credenciales**, porque Expo las mete en el paquete.

`scripts/build-red.mjs` sí habla con la EMT directamente, desde el ordenador, con
`EMT_CLIENT_ID` y `EMT_PASSKEY` (sin el prefijo). Ver [.env.example](.env.example).

## Comprobaciones

```
npm install
npm run typecheck
npx expo export --platform ios   # empaqueta (detecta errores de import)
```
