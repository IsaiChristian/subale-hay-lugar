/* Qué apodos se aceptan en la tabla pública. Para agregar palabras, escríbelas sin acentos y en minúsculas. */
const DENTRO = ['pendej', 'verga', 'ching', 'cabron', 'culer', 'puta', 'puto', 'putit', 'mamada', 'mamon', 'pinche', 'ojete', 'joto', 'maric', 'panoch', 'pito', 'cogid', 'cojer', 'coger', 'mierd', 'cagad', 'zorra', 'perra', 'nalg', 'tetas', 'chichi', 'pornog', 'xxx', 'fuck', 'shit', 'bitch', 'nigg', 'hitler', 'nazi', 'violad', 'pedofil', 'narco', 'sicario', 'cartel'];
const SOLAS = ['culo', 'ano', 'pene', 'ptm', 'ctm', 'vrg', 'vrga', 'hdp', 'alv', 'naco', 'indio', 'sexo', 'porno', 'cjng', 'cds', 'dick', 'cock', 'ass', 'admin', 'pozolcode', 'fag', 'cum', 'kkk'];
const BIEN = ['computa', 'disputa', 'diputa', 'reputa', 'caputo', 'pitoni', 'chichil', 'chichim', 'maricar', 'maricel', 'maricru', 'marichu', 'escoger', 'recoger', 'papito', 'capito', 'vergara', 'lupito', 'pepito']; /* se quitan antes de revisar */
const NUM = {0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g'};
const llano = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function apodoValido(x) {
  if (typeof x !== 'string' || x.length > 40) return null;
  const t = x.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!/^[\p{Script=Latin}\d ._-]{2,12}$/u.test(t) || !/\p{L}/u.test(t) || (t.match(/\d/g) || []).length > 5) return null; /* sin teléfonos, correos ni ligas */
  if (/\.(com|mx|net|org|io|gg)$/i.test(t)) return null;
  const palabras = llano(t).replace(/[013457890]/g, d => NUM[d] || d).split(/[^a-z]+/).filter(Boolean);
  if (palabras.some(p => SOLAS.includes(p) || SOLAS.includes(p.replace(/(.)\1+/g, '$1')))) return null;
  const j = palabras.join(''), u = j.replaceAll('v', 'u');
  const limpia = v => BIEN.reduce((s, b) => s.replaceAll(b, ' '), v), una = v => v.replace(/(.)\1+/g, '$1');
  if ([j, u].some(v => DENTRO.some(m => limpia(v).includes(m)))) return null;
  if ([una(j), una(u)].some(v => DENTRO.some(m => m === una(m) && limpia(v).includes(m)))) return null; /* letras repetidas: puuuta */
  return t;
}
