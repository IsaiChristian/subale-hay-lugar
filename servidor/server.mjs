/* Servidor de "Súbale, hay lugar": entrega el juego y guarda los récords. Solo usa Node, sin instalar nada más.
   En el servidor corre con Docker (ver LEEME.md). Para probar en casa: probar-en-celular.command */
import {createServer} from 'node:http';
import {readFileSync, readdirSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash, createHmac, randomBytes, timingSafeEqual} from 'node:crypto';
import {brotliCompressSync, gzipSync, constants as Z} from 'node:zlib';
import {networkInterfaces} from 'node:os';
import {abre} from './base.mjs';
import {apodoValido} from './apodos.mjs';

const DIR = join(import.meta.dirname, '..'), PRUEBA = !!process.env.PRUEBA;
const DATOS = process.env.DATOS || join(import.meta.dirname, PRUEBA ? 'datos-prueba' : 'datos');
const PUERTO = +process.env.PUERTO || (PRUEBA ? 8048 : 8080);
const SITIO = (process.env.SITIO || '').replace(/\/+$/, '');
if (SITIO && !/^https?:\/\/[\w.:-]+$/.test(SITIO)) { console.error('SITIO debe ser como https://juego.midominio.mx'); process.exit(1); }

/* ---------- Archivos ---------- Se cargan al encender; solo se entrega lo que está en esta lista. */
const TIPOS = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', webmanifest: 'application/manifest+json; charset=utf-8', txt: 'text/plain; charset=utf-8'};
const JUEGO = ['three.min.js', 'combi-modelo.js', 'pasajeros-modelo.js', 'chofer-modelo.js', 'monumentos-modelo.js', 'juego.js'];
const lista = d => readdirSync(join(DIR, d)).filter(f => TIPOS[f.split('.').pop()]).map(f => d + '/' + f);
const archivos = new Map();
function pon(ruta, cuerpo) {
  const tipo = TIPOS[ruta.split('.').pop()], v = createHash('sha256').update(cuerpo).digest('hex').slice(0, 12), a = {tipo, v, cuerpo};
  if (/^(text|application)/.test(tipo)) { a.br = brotliCompressSync(cuerpo, {params: {[Z.BROTLI_PARAM_QUALITY]: PRUEBA ? 4 : 10, [Z.BROTLI_PARAM_SIZE_HINT]: cuerpo.length}}); a.gzip = gzipSync(cuerpo, {level: 9}); }
  archivos.set('/' + ruta, a); return a;
}
for (const f of [...JUEGO, 'carga.js', 'manifest.webmanifest', ...lista('imagenes'), ...lista('letras')]) pon(f, readFileSync(join(DIR, f)));
{ /* la página lleva el tamaño y la huella de cada archivo: así la barra es exacta y una versión nueva se descarga sola */
  const peso = JUEGO.map(f => ({f, b: archivos.get('/' + f).cuerpo.length, v: archivos.get('/' + f).v}));
  const html = readFileSync(join(DIR, 'index.html'), 'utf8').replaceAll('%SITIO%', SITIO).replace(/(id="archivos">).*?(<\/script>)/s, (_, a, b) => a + JSON.stringify(peso) + b).replace('src="carga.js"', 'src="carga.js?v=' + archivos.get('/carga.js').v + '"');
  archivos.set('/', pon('index.html', Buffer.from(html)));
  archivos.set('/favicon.ico', archivos.get('/imagenes/icono-32.png'));
  pon('robots.txt', Buffer.from('User-agent: *\nDisallow: /api/\n'));
}
const CSP = "default-src 'none'; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const SEGURAS = {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'};
function archivo(req, res, url) {
  const a = archivos.get(url.pathname);
  if (!a) return manda(res, 404, {error: 'No existe'});
  const acepta = req.headers['accept-encoding'] || '', cod = a.br && /\bbr\b/.test(acepta) ? 'br' : a.gzip && /\bgzip\b/.test(acepta) ? 'gzip' : '';
  const etag = '"' + a.v + (cod && '-' + cod) + '"', fijo = url.searchParams.get('v') === a.v;
  const h = {...SEGURAS, 'Content-Type': a.tipo, ETag: etag, Vary: 'Accept-Encoding', 'Cache-Control': fijo ? 'public, max-age=31536000, immutable' : /^(image|font)/.test(a.tipo) ? 'public, max-age=86400' : 'no-cache'};
  if (a.tipo.startsWith('text/html')) h['Content-Security-Policy'] = CSP;
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
  const c = cod ? a[cod] : a.cuerpo; if (cod) h['Content-Encoding'] = cod; h['Content-Length'] = c.length;
  res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : c);
}

/* ---------- Récords ----------
   Límites por ruta: segundos mínimos posibles, gente que hay por vuelta y número de vueltas.
   Si cambias las pistas o los precios en juego.js, cambia también esto. */
const RUTAS = {tuxtla: {min: 57, gente: 44, vueltas: 2}, sancris: {min: 40, gente: 20, vueltas: 3}, chiapa: {min: 42, gente: 20, vueltas: 3}, palenque: {min: 47, gente: 24, vueltas: 3}};
const PREMIO = [500, 300, 150, 50], PASAJE = 10, COLORES = ['#e5196e', '#ffc928', '#2f6fde', '#ff6b3d', '#7a48c9'], VIDA = 2 * 3600e3;
mkdirSync(DATOS, {recursive: true});
const db = abre(join(DATOS, 'records.db')), CLAVE = db.clave(() => randomBytes(32).toString('hex'));
const firma = t => createHmac('sha256', CLAVE).update(t).digest('base64url');
const quien = req => { const k = req.headers['x-jugador'] || ''; return /^[0-9a-f]{32}$/.test(k) ? createHash('sha256').update('jugador:' + k).digest('hex').slice(0, 24) : null; }; /* la clave del celular nunca se guarda */
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
class Mal extends Error { constructor(codigo, texto) { super(texto); this.codigo = codigo; } }

function partida(req, q) {
  const j = quien(req); if (!j || !Object.hasOwn(RUTAS, q.mapa)) throw new Mal(400, 'Datos incompletos.');
  const t = [q.mapa, j, Date.now(), randomBytes(9).toString('base64url')].join('.'); return {ficha: t + '.' + firma(t)};
}
function record(req, q) {
  const j = quien(req), R = Object.hasOwn(RUTAS, q.mapa) && RUTAS[q.mapa]; if (!j || !R || typeof q.ficha !== 'string' || q.ficha.length > 200) throw new Mal(400, 'Datos incompletos.');
  const i = q.ficha.lastIndexOf('.'), t = q.ficha.slice(0, i), f = Buffer.from(q.ficha.slice(i + 1)), g = Buffer.from(firma(t));
  if (f.length !== g.length || !timingSafeEqual(f, g)) throw new Mal(403, 'Esta marca no es válida.');
  const [mapa, dueno, desde, unica] = t.split('.'), paso = Date.now() - desde;
  if (mapa !== q.mapa || dueno !== j) throw new Mal(403, 'Esta marca no es válida.');
  if (paso > VIDA) throw new Mal(410, 'Pasó mucho tiempo desde esa carrera.');
  /* ¿es una carrera posible? */
  const posible = typeof q.tiempo === 'number' && q.tiempo >= R.min && q.tiempo < 1800 && paso + 4000 >= q.tiempo * 1000 /* nadie termina antes de lo que dura */
    && ent(q.lugar, 1, 4) && ent(q.pasaje, 0, R.gente) && ent(q.cobrado, 0, 1e5) && q.cobrado % PASAJE === 0
    && q.cobrado <= R.gente * R.vueltas * PASAJE * (q.pasaje >= 10 ? 3 : q.pasaje >= 6 ? 2 : 1) && q.dinero === q.cobrado + PREMIO[q.lugar - 1];
  if (!posible) throw new Mal(422, 'Esta marca no es válida.');
  const p = perfil(q);
  if (!db.usaFicha(unica, Date.now(), VIDA)) throw new Mal(409, 'Esa carrera ya se guardó.');
  return db.guarda(j, p, q.mapa, {dinero: q.dinero, tiempo: Math.round(q.tiempo * 10) / 10, pasaje: q.pasaje}, Date.now());
}
function perfil(q) {
  const apodo = apodoValido(q.apodo); if (!apodo) throw new Mal(422, 'apodo');
  return {apodo, num: /^\d{1,3}$/.test(q.num) ? q.num : '48', color: COLORES.includes(q.color) ? q.color : COLORES[0]};
}
const API = {
  'GET /api/records': (req, _, url) => { const m = url.searchParams.get('mapa'); if (!Object.hasOwn(RUTAS, m)) throw new Mal(400, 'Esa ruta no existe.'); return db.tabla(m, quien(req)); },
  'POST /api/partida': partida, 'POST /api/record': record,
  'POST /api/apodo': (req, q) => { const j = quien(req); if (!j) throw new Mal(400, 'Datos incompletos.'); db.renombra(j, perfil(q)); return {ok: true}; },
  'POST /api/borrar': req => { const j = quien(req); if (!j) throw new Mal(400, 'Datos incompletos.'); db.borra(j); return {ok: true}; },
};

/* ---------- Tope de peticiones por conexión ---------- Vive en memoria y se borra cada 10 minutos; no se guardan direcciones IP. Es amplio porque muchos celulares comparten la misma. */
const cuenta = new Map(); setInterval(() => cuenta.clear(), 600e3).unref();
const ip = req => (req.headers['x-real-ip'] || req.headers['x-forwarded-for']?.split(',').at(-1) || req.socket.remoteAddress || '').trim();
function manda(res, codigo, o) { const c = Buffer.from(JSON.stringify(o)); res.writeHead(codigo, {...SEGURAS, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': c.length, 'Cache-Control': 'no-store'}); res.end(c); }
async function lee(req) {
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Mal(415, 'Datos incompletos.');
  let n = 0; const p = []; for await (const c of req) { n += c.length; if (n > 2048) throw new Mal(413, 'Demasiados datos.'); p.push(c); }
  let q; try { q = JSON.parse(Buffer.concat(p)); } catch { throw new Mal(400, 'Datos incompletos.'); }
  if (!q || typeof q !== 'object' || Array.isArray(q)) throw new Mal(400, 'Datos incompletos.'); return q;
}
const srv = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/salud') { db.tabla('tuxtla'); return manda(res, 200, {ok: true}); }
    if (!url.pathname.startsWith('/api/')) return req.method === 'GET' || req.method === 'HEAD' ? archivo(req, res, url) : manda(res, 405, {error: 'No permitido'});
    const k = ip(req), n = (cuenta.get(k) || 0) + 1; cuenta.set(k, n); if (n > 600) throw new Mal(429, 'Vas muy rápido. Intenta en unos minutos.');
    const f = API[req.method + ' ' + url.pathname]; if (!f) throw new Mal(404, 'No existe');
    manda(res, 200, f(req, req.method === 'POST' ? await lee(req) : null, url));
  } catch (e) {
    if (!(e instanceof Mal)) console.error(new Date().toISOString(), req.method, req.url.split('?')[0], e);
    if (!res.headersSent) manda(res, e.codigo || 500, {error: e instanceof Mal ? e.message : 'Algo falló. Intenta en un rato.'}); else res.destroy();
  }
});
srv.requestTimeout = 15e3; srv.headersTimeout = 10e3;
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `El puerto ${PUERTO} ya está ocupado.` : e); process.exit(1); });

if (PRUEBA) { /* solo en la red de la casa: escucha en la dirección del wifi, no en internet */
  const casa = Object.values(networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address))?.address;
  if (!casa) { console.error('No encuentro una red de casa. Conéctate al wifi e intenta otra vez.'); process.exit(1); }
  srv.listen(PUERTO, casa, () => console.log(`\n  En tu celular, con el mismo wifi, abre:\n\n     http://${casa}:${PUERTO}\n\n  Para ver los cuadros por segundo:  http://${casa}:${PUERTO}/?fps\n  Los récords de prueba no se mezclan con los reales.\n  Para apagarlo: Control+C\n`));
} else srv.listen(PUERTO, () => console.log(`Súbale, hay lugar: puerto ${PUERTO}, sitio ${SITIO || 'sin definir (falta SITIO para la imagen al compartir)'}`));
const cierra = () => { srv.close(() => { db.cierra(); process.exit(0); }); srv.closeAllConnections(); };
process.on('SIGTERM', cierra); process.on('SIGINT', cierra);
