# Publicar "Súbale, hay lugar"

Un solo contenedor entrega el juego y guarda los récords. No usa PHP, MySQL ni servicios de fuera. En reposo ocupa unos 30 MB de memoria, y cada jugador nuevo descarga cerca de 1 MB.

**Todavía no está publicado.** Faltan el servidor y elegir la dirección.

## Subirlo al servidor

1. Apunta un subdominio al servidor, por ejemplo `juego.tudominio.mx`.
2. Copia al servidor el repositorio completo (sin `modelos/` si quieres ahorrar espacio) y entra a `servidor/`.
3. `cp .env.ejemplo .env` y pon en `SITIO` la dirección completa, con `https://`. Sin ella WhatsApp no muestra la imagen al compartir.
4. `docker compose up -d --build`
5. En Nginx Proxy Manager crea el sitio hacia el puerto 8090, con certificado SSL y "Force SSL".
6. Cierra el puerto 8090 en el firewall para que solo se entre por Nginx Proxy Manager.
7. Abre la dirección en el celular, corre una carrera y revisa que tu apodo salga en Récords. Manda la liga por WhatsApp para ver la imagen.

Para probarlo en privado antes, ponle una lista de acceso con contraseña en Nginx Proxy Manager.

## Actualizarlo

Copia los archivos nuevos y repite el paso 4. Los récords se quedan, porque viven en el volumen `records`. Los celulares bajan solo lo que cambió. **No uses `docker compose down -v`: borra los récords.**

## Cuidar la tabla

```
docker compose exec juego node servidor/admin.mjs lista
docker compose exec juego node servidor/admin.mjs borra CLAVE
docker compose exec juego node servidor/admin.mjs respaldo
docker compose cp juego:/datos ./respaldos
```

- Las palabras prohibidas en los apodos están en `apodos.mjs`.
- Cada jugador aparece una vez por tabla, con su mejor marca.
- El servidor rechaza marcas imposibles: más rápidas que la combi, con más gente de la que hay, repetidas o enviadas antes de que pase el tiempo de la carrera. Alguien que sepa programar todavía podría inventar una marca creíble; esa se borra a mano. Si algún día hay premios, falta que el servidor repita la carrera para comprobarla.
- Los límites salen de las pistas. Si cambias pistas, vueltas o precios en `juego.js`, cambia también `RUTAS`, `PREMIO` y `PASAJE` en `server.mjs`.

## Datos que guarda

Apodo, número y color de la combi, marcas y fecha. No guarda nombres, correos ni direcciones IP. Cada quien puede borrar lo suyo en Récords, "Borrar mis marcas". Nginx Proxy Manager sí lleva su propio registro de visitas con direcciones IP.

## Qué se probó

El 27 de diciembre de 2026, en la Mac de Chris: contenedor construido desde cero, 4 rutas completas, marcas falsas y repetidas, reinicio sin perder récords, respaldo, botón de regresar, pausa, sin conexión y pantallas de celular parado, acostado y computadora. Falta probarlo detrás de Nginx Proxy Manager con https, y en un iPhone.

## Probar en casa

Doble clic a `probar-en-celular.command`. Los récords de esas pruebas van a `servidor/datos-prueba/` y no se mezclan.
