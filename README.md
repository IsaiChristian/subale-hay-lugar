# ¡Súbale, hay lugar! 🚐

**Carreras de combis por Chiapas.** Sube pasaje, esquiva baches y gánales a las demás combis en Tuxtla, San Cristóbal, Chiapa de Corzo y Palenque.

### [▶ Jugar en el navegador](https://isaichristian.github.io/subale-hay-lugar/)

![Una combi con la gente montada en el techo, corriendo por Tuxtla](imagenes/compartir.jpg)

*A 3D minibus racing game set in Chiapas, Mexico. Plain JavaScript and Three.js, no build step, about 1 MB for a new player.*

![Carga, portada, selección de ruta, resultado y récords](docs/pantallas.jpg)

## Cómo se juega

- **Celular:** toca el lado izquierdo o derecho de la pantalla para dar vuelta.
- **Teclado:** flechas o `A` y `D`; `S` o flecha abajo para frenar.
- Cobras por cada pasajero que subes y hay premio por llegar primero.

## Qué tiene adentro

- **Sin framework ni compilación:** `index.html`, `juego.js` y Three.js. Abre con doble clic.
- **Modelos hechos con código:** la combi, el chofer, los pasajeros y los monumentos salen de scripts de Python para Blender 4.5 (`modelos/`).
- **Tabla de récords propia:** un servidor chico en Node, sin dependencias, que rechaza marcas imposibles y filtra apodos. No guarda correos ni direcciones IP.
- **Un solo contenedor** para publicarlo, de unos 30 MB de memoria en reposo.

## Correrlo con récords

Necesita Node 24.

```bash
PRUEBA=1 npm start
```

Con Docker: [`servidor/LEEME.md`](servidor/LEEME.md). En la versión de GitHub Pages el juego funciona completo, pero sin la tabla de todos.

## Licencia

- **Código:** MIT.
- **Modelos, imágenes, textos del juego, nombre y logo de Pozolcode:** © 2026 Christian Isai. Todos los derechos reservados; pregúntame antes de usarlos.
- **Three.js:** MIT. **Letras Chango y Baloo 2:** SIL Open Font License 1.1, en `letras/`.

Los personajes son ficticios. Hecho en Tuxtla Gutiérrez por [Pozolcode](https://github.com/IsaiChristian).
