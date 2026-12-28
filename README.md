# ¡Súbale, hay lugar! — Paquete para Google AI Studio

Paquete listo para importar en **Google AI Studio (Build / Apps)**.

## Cómo subirlo a Google AI Studio

### Opción 1: Importar desde GitHub (recomendada)
Google AI Studio no tiene un botón directo para subir un `.zip`, así que la forma más limpia es:
1. Sube el contenido de esta carpeta a un repositorio en GitHub (puede ser privado).
2. Abre [Google AI Studio](https://aistudio.google.com/) en modo **Build**.
3. Haz clic en **`+`** (junto al cuadro de prompt) y elige **Import from GitHub**.
4. Selecciona tu repositorio; AI Studio leerá `package.json`, levantará Vite y te dejará publicarlo desde el botón **Deploy / Share**.

### Opción 2: Subir archivos en un workspace nuevo
1. Crea un app nueva en **Build** y pídele al asistente que limpie los archivos de ejemplo.
2. Sube `index.html`, `package.json`, `vite.config.js` y la carpeta `public/` (o el `.zip` descomprimido).

## Nota sobre los récords
Este paquete corre 100% en el navegador (estático). El juego funciona completo, pero la tabla global de récords requiere el servidor Node que está en `../servidor/`.
