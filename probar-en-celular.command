#!/bin/bash
# Abre el juego en el celular por el wifi de la casa. Doble clic para encender; Control+C o cerrar la ventana para apagar.
# Es el mismo servidor que irá a internet, pero solo escucha en la red de la casa. No publica nada.
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || for d in "$HOME"/.nvm/versions/node/*/bin /usr/local/bin /opt/homebrew/bin; do [ -x "$d/node" ] && PATH="$d:$PATH"; done
command -v node >/dev/null || { echo "Falta Node en esta computadora. Pídele a Claude que lo revise."; read -r; exit 1; }
PRUEBA=1 exec node servidor/server.mjs
