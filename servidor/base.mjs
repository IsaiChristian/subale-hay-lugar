/* Base de datos de récords (SQLite, un solo archivo). La usan server.mjs y admin.mjs. */
import {DatabaseSync} from 'node:sqlite';
export const CATS = {dinero: 'DESC', tiempo: 'ASC', pasaje: 'DESC'};
export function abre(ruta) {
  const d = new DatabaseSync(ruta);
  d.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS ajustes(k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS jugadores(id TEXT PRIMARY KEY, apodo TEXT NOT NULL, num TEXT NOT NULL, color TEXT NOT NULL, visto INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS marcas(jugador TEXT NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE, mapa TEXT NOT NULL, cat TEXT NOT NULL, valor REAL NOT NULL, t INTEGER NOT NULL, PRIMARY KEY(jugador,mapa,cat)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS por_valor ON marcas(mapa,cat,valor,t);
    CREATE TABLE IF NOT EXISTS fichas(id TEXT PRIMARY KEY, t INTEGER NOT NULL) WITHOUT ROWID;`);
  const q = {}, p = s => q[s] ||= d.prepare(s);
  const lugar = (mapa, cat, v, t) => 1 + p(`SELECT count(*) n FROM marcas WHERE mapa=? AND cat=? AND (valor${CATS[cat] === 'ASC' ? '<' : '>'}? OR (valor=? AND t<?))`).get(mapa, cat, v, v, t).n;
  const mia = (j, mapa, cat) => p('SELECT m.valor v, m.t, j.apodo, j.num, j.color FROM marcas m JOIN jugadores j ON j.id=m.jugador WHERE m.jugador=? AND m.mapa=? AND m.cat=?').get(j, mapa, cat);
  const top = (mapa, cat, n) => p(`SELECT j.id, j.apodo, j.num, j.color, m.valor v, m.t FROM marcas m JOIN jugadores j ON j.id=m.jugador WHERE m.mapa=? AND m.cat=? ORDER BY m.valor ${CATS[cat]}, m.t LIMIT ?`).all(mapa, cat, n);
  return {
    clave(nueva) { p("INSERT OR IGNORE INTO ajustes VALUES('clave',?)").run(nueva()); return p("SELECT v FROM ajustes WHERE k='clave'").get().v; },
    /* cada ficha sirve una vez */
    usaFicha(id, t, vida) { p('DELETE FROM fichas WHERE t<?').run(t - 2 * vida); return p('INSERT OR IGNORE INTO fichas VALUES(?,?)').run(id, t).changes === 1; },
    guarda(j, perfil, mapa, valores, t) {
      const nuevas = {}, lugares = {};
      d.exec('BEGIN IMMEDIATE');
      try {
        p('INSERT INTO jugadores VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET apodo=excluded.apodo, num=excluded.num, color=excluded.color, visto=excluded.visto').run(j, perfil.apodo, perfil.num, perfil.color, t);
        for (const cat in CATS) nuevas[cat] = p(`INSERT INTO marcas VALUES(?,?,?,?,?) ON CONFLICT DO UPDATE SET valor=excluded.valor, t=excluded.t WHERE excluded.valor${CATS[cat] === 'ASC' ? '<' : '>'}marcas.valor`).run(j, mapa, cat, valores[cat], t).changes === 1;
        d.exec('COMMIT');
      } catch (e) { d.exec('ROLLBACK'); throw e; }
      for (const cat in CATS) { const m = mia(j, mapa, cat); lugares[cat] = lugar(mapa, cat, m.v, m.t); }
      return {nuevas, lugares};
    },
    tabla(mapa, j) {
      const r = {};
      for (const cat in CATS) { const m = j && mia(j, mapa, cat); r[cat] = {top: top(mapa, cat, 10).map(({id, apodo, num, color, v}) => ({apodo, num, color, v, ...(id === j ? {yo: true} : {})})), ...(m ? {yo: {apodo: m.apodo, num: m.num, color: m.color, v: m.v, lugar: lugar(mapa, cat, m.v, m.t)}} : {})}; }
      return r;
    },
    top,
    renombra: (j, f) => p('UPDATE jugadores SET apodo=?, num=?, color=? WHERE id=?').run(f.apodo, f.num, f.color, j).changes,
    borra: j => p('DELETE FROM jugadores WHERE id=?').run(j).changes,
    busca: ini => p("SELECT id, apodo FROM jugadores WHERE substr(id,1,?)=?").all(ini.length, ini),
    cuantos: () => p('SELECT count(*) n FROM jugadores').get().n,
    respaldo: a => d.exec(`VACUUM INTO '${a.replaceAll("'", "''")}'`),
    cierra: () => d.close(),
  };
}
