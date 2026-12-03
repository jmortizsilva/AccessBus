#!/usr/bin/env bash
#
# Compila la app de PRUEBAS para el simulador y la instala. Pensado para usarse por SSH, sin abrir
# Xcode y sin AppleScript: `npx expo run:ios` hace esto mismo pero termina llamando a System Events
# para traer la ventana del Simulador al frente, y sin sesion grafica eso mata el proceso y se lleva
# Metro consigo.
#
# Uso:  herramientas/compilar-simulador.sh ["iPhone 18 Pro"]
#
# Despues:  npx expo start --dev-client          (en un terminal, y se deja)
#           xcrun simctl launch --terminate-running-process <UDID> com.jmortizsilva.busmadrid.dev --initialUrl "http://localhost:8081"
#           (no `simctl openurl`: saca un dialogo de confirmacion que por SSH no se puede pulsar)
#
# Copiado de EasyWeather (Tiempo/easyweather/herramientas/compilar-simulador.sh) el 2026-12-03.
# El detalle y el porque de cada paso estan alli, en docs/COMPILAR-EN-EL-MAC.md.
set -eu

ID_PRUEBAS=com.jmortizsilva.busmadrid.dev
SIMULADOR="${1:-iPhone 18 Pro}"
SALIDA=.build-simulador

cd "$(dirname "$0")/.."

# 1. El nativo tiene que llevar el identificador de pruebas, y hay que mirarlo en vez de confiar en
# la variable: `prebuild` NO rehace un ios/ que ya existe, asi que un ios/ generado alguna vez sin
# APP_VARIANT se queda con el identificador de produccion para siempre. En iOS, mismo identificador
# = misma app, y eso sustituye en el iPhone la de la App Store.
if ! grep -qs "PRODUCT_BUNDLE_IDENTIFIER = $ID_PRUEBAS;" ios/*.xcodeproj/project.pbxproj; then
  echo "== El ios/ que hay no es el de pruebas: regenerando de cero"
  APP_VARIANT=development npx expo prebuild -p ios --clean
  # prebuild cambia los guiones "ios" y "android" de package.json a `expo run:*`. Aquí no se
  # quiere: se devuelven a como estaban (visto el 2026-12-03 en AccessBus).
  sed -i '' 's#"android": "expo run:android"#"android": "expo start --android"#; s#"ios": "expo run:ios"#"ios": "expo start --ios"#' package.json
fi

# 2. Con APP_VARIANT la app se llama «AccessBus Dev», y prebuild bautiza el proyecto con el nombre
# de la app: el workspace y el scheme son AccessBusDev. Se pregunta, no se escribe.
W=$(ls -d ios/*.xcworkspace)
S=$(basename "$W" .xcworkspace)
echo "== Compilando $S para simulador"

xcodebuild -workspace "$W" -scheme "$S" -configuration Debug \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "$SALIDA" \
  build

APP="$SALIDA/Build/Products/Debug-iphonesimulator/$S.app"

# 3. La comprobacion que protege la app publicada: se mira en la app YA COMPILADA, que es lo unico
# que de verdad se va a instalar.
IDENTIFICADOR=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")
if [ "$IDENTIFICADOR" != "$ID_PRUEBAS" ]; then
  echo "ABORTADO: la app compilada dice $IDENTIFICADOR y no $ID_PRUEBAS" >&2
  exit 1
fi
echo "== Identificador correcto: $IDENTIFICADOR"

# Por identificador y no por `booted`: con dos simuladores encendidos, `booted` coge uno
# cualquiera (en este Mac suele haber otro encendido para EasyWeather).
UDID=$(xcrun simctl list devices available | grep -F "    $SIMULADOR (" | head -1 | grep -oE '[0-9A-F-]{36}')
if [ -z "$UDID" ]; then
  echo "No hay ningun simulador llamado $SIMULADOR" >&2
  exit 1
fi
if ! xcrun simctl list devices | grep -q "$UDID) (Booted)"; then
  echo "== Arrancando $SIMULADOR"
  xcrun simctl boot "$UDID"
  xcrun simctl bootstatus "$UDID" -b
fi

xcrun simctl install "$UDID" "$APP"
echo "== Instalada en $SIMULADOR ($UDID)"
echo "   Ahora: npx expo start --dev-client, y"
echo "   xcrun simctl launch --terminate-running-process $UDID $ID_PRUEBAS --initialUrl http://localhost:8081"
