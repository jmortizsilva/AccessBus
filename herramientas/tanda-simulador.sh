#!/usr/bin/env bash
#
# Recorre las pantallas de un fichero (docs/pantallas.txt) en el simulador y captura cada una con
# `simctl io screenshot`, que incluye la barra de estado y las pestañas. Navega con el servicio
# `navegar` del puente, así que el servidor del puente tiene que estar levantado y la app
# conectada.
#
# Uso:  herramientas/tanda-simulador.sh <UDID> docs/pantallas.txt <condicion> [espera-en-segundos]
#
# La condición (texto grande, modo oscuro) se pone ANTES con simctl, por ejemplo:
#   xcrun simctl ui <UDID> content_size accessibility-extra-extra-extra-large
# y la captura queda en docs/capturas/<nombre>-<condicion>.png.
set -eu

UDID="$1"
FICHERO="$2"
CONDICION="$3"
ESPERA="${4:-2}"
PUERTO="${PUERTO_PUENTE:-8790}"

cd "$(dirname "$0")/.."
mkdir -p docs/capturas

grep -vE '^\s*(#|$)' "$FICHERO" | while read -r RUTA NOMBRE _; do
  NOMBRE="${NOMBRE:-$(echo "$RUTA" | tr '/' '-')}"
  RESPUESTA=$(curl -s -X POST "http://127.0.0.1:$PUERTO/pedir" -H 'content-type: application/json' \
    -d "{\"servicio\":\"navegar\",\"parametros\":{\"ruta\":\"$RUTA\"}}")
  if ! echo "$RESPUESTA" | grep -qE '"ok": ?true'; then
    echo "FALLO  $RUTA: $RESPUESTA"
    continue
  fi
  sleep "$ESPERA"
  xcrun simctl io "$UDID" screenshot --type=png "docs/capturas/$NOMBRE-$CONDICION.png" >/dev/null 2>&1
  echo "ok     $NOMBRE-$CONDICION"
done
