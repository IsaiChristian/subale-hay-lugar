/* Cuidar la tabla de récords. En el servidor:
   docker compose exec juego node servidor/admin.mjs lista            los 10 mejores de cada ruta, con su clave
   docker compose exec juego node servidor/admin.mjs borra 3fa9c1     borra a ese jugador y todas sus marcas
   docker compose exec juego node servidor/admin.mjs respaldo         copia la base a datos/respaldo-FECHA.db */
import {join} from 'node:path';
import {abre, CATS} from './base.mjs';
const DATOS = process.env.DATOS || join(import.meta.dirname, 'datos'), db = abre(join(DATOS, 'records.db')), [que, clave] = process.argv.slice(2);
if (que === 'lista') {
  console.log(db.cuantos() + ' jugadores en total');
  for (const mapa of ['tuxtla', 'sancris', 'chiapa', 'palenque']) for (const cat in CATS) { const l = db.top(mapa, cat, 10); if (l.length) { console.log(`\n${mapa}, ${cat}`); l.forEach((q, i) => console.log(`${String(i + 1).padStart(3)}  ${q.id.slice(0, 8)}  ${q.apodo.padEnd(12)} ${q.v}  ${new Date(q.t).toISOString().slice(0, 16).replace('T', ' ')}`)); } }
} else if (que === 'borra' && /^[0-9a-f]{6,24}$/.test(clave || '')) {
  const l = db.busca(clave); if (l.length !== 1) console.log(l.length ? 'Esa clave es de varios; escribe más letras.' : 'No hay nadie con esa clave.'); else { db.borra(l[0].id); console.log('Listo, se borró a ' + l[0].apodo + '.'); }
} else if (que === 'respaldo') { const a = join(DATOS, 'respaldo-' + new Date().toISOString().slice(0, 19).replaceAll(':', '') + '.db'); db.respaldo(a); console.log('Respaldo en ' + a);
} else console.log('Usa: lista, borra CLAVE o respaldo');
db.cierra();
