#!/bin/sh
#
# Consultas a EAS con la sesión de la Terminal, para que Claude Code pueda seguir una build sin
# ver el token. La sesión es EXPO_TOKEN en ~/.zshrc, que solo carga un zsh interactivo: por eso
# se pasa por `zsh -i`.
#
# Solo deja pasar órdenes que consultan. Lo que publica o cambia algo (build, update, submit,
# env:create, env:delete) no pasa por aquí: lo lanza una persona.
#
# Uso:  herramientas/eas-consulta.sh build:list --platform ios --limit 3
#
# Los argumentos van a zsh como parámetros ("$@"), no dentro del texto de la orden, así que no se
# puede colar otra orden con un punto y coma.
set -eu

ORDEN="${1:-}"
case "$ORDEN" in
  build:list | build:view | submit:list | update:list | update:view | env:list | whoami) ;;
  *)
    echo "No permitido: \"$ORDEN\". Solo build:list, build:view, submit:list, update:list," >&2
    echo "update:view, env:list y whoami." >&2
    exit 2
    ;;
esac

cd "$(dirname "$0")/.."
# env:list sin --include-sensitive no enseña los valores sensibles; aquí no se deja pedirlos.
for argumento in "$@"; do
  case "$argumento" in
    --include-sensitive | --include-file-content)
      echo "No permitido: $argumento" >&2
      exit 2
      ;;
  esac
done

exec zsh -i -c 'npx eas-cli "$@"' zsh "$@"
