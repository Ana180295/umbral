// Mide las líneas de tránsito del bloque B (decisión 0041) sobre 2026: cuántos
// tránsitos exactos caen en cada día, por grupos de cuerpos, y cuántos días se
// quedan sin ninguno. No es parte de la app: es la medida del 27 de noviembre
// de 2026, con la persona inventada de herramientas/datos-prueba.json.
//
// Mide los dos días que importan:
//   · el día lunar de la app, de salida a salida de la Luna (0029), visto
//     desde el observador de la app (el mismo que pone index.html);
//   · el día civil de Madrid, el de la medida del 19-21 de noviembre, para
//     comprobar que el motor da lo mismo que aquella medida.
//
//   node herramientas/medir-transitos.mjs    → resumen en JSON
import fs from 'node:fs';
import { createRequire } from 'node:module';
const R = new URL('../', import.meta.url).pathname;
globalThis.Astronomy = createRequire(import.meta.url)(R + 'app/js/vendor/astronomy.browser.min.js');
const C = await import(R + 'app/js/carta.js');
const P = await import(R + 'app/js/perfil.js');
const LUNA = await import(R + 'app/js/luna.js');

const d = JSON.parse(fs.readFileSync(R + 'herramientas/datos-prueba.json', 'utf8'));
const nac = P.construirPerfilNacimiento({ fecha: d.fecha, hora: d.hora, precision_hora: 'exacta', zona: d.zona, lat: d.lat, lon: d.lon, altitud: d.altitud });
const k = P.cartaDelPerfil(nac).carta;
const NATAL = Object.fromEntries(Object.entries(k.cuerpos).map(([c, v]) => [c, v.longitud]));
NATAL.ASC = k.angulos.ASC; NATAL.MC = k.angulos.MC;

const GRUPO = { Moon: 'Luna', Sun: 'Sol', Mercury: 'rápidos', Venus: 'rápidos', Mars: 'rápidos', Jupiter: 'lentos', Saturn: 'lentos', Uranus: 'transpersonales', Neptune: 'transpersonales', Pluto: 'transpersonales', Chiron: 'Quirón' };
const GRUPOS = ['Luna', 'Sol', 'rápidos', 'lentos', 'transpersonales', 'Quirón'];

function medir(dias) {
  const cuentas = dias.map(({ empieza, termina }) => {
    const t = C.transitosExactos(NATAL, empieza, termina);
    const g = Object.fromEntries(GRUPOS.map((x) => [x, 0]));
    for (const e of t) g[GRUPO[e.transita]]++;
    return { total: t.length, sin_luna: t.length - g.Luna, ...g };
  });
  const estad = (clave) => {
    const s = cuentas.map((c) => c[clave]).sort((a, b) => a - b);
    return {
      total: s.reduce((a, b) => a + b, 0),
      media: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2),
      mediana: s[s.length >> 1], max: s.at(-1),
      dias_con_cero: s.filter((x) => x === 0).length
    };
  };
  return {
    dias: dias.length,
    todos: estad('total'),
    sin_luna: estad('sin_luna'),
    por_grupo: Object.fromEntries(GRUPOS.map((g) => [g, estad(g)])),
    dias_vacios: dias.filter((_, i) => cuentas[i].total === 0).map((x) => x.etiqueta)
  };
}

// Días lunares de 2026: los que empiezan entre el 1 de enero y el 31 de
// diciembre (hora de Madrid), desde el observador de la app.
const OBS = LUNA.observador({ lat: 39.005556, lon: -1.862222, altitud: 674 });
const fD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
const lunares = [];
for (let dl = LUNA.diaLunar(Date.UTC(2026, 0, 1, 0), OBS); dl; dl = LUNA.diaLunar(dl.termina, OBS)) {
  if (dl.empieza >= Date.UTC(2026, 11, 31, 23)) break;
  if (dl.empieza >= Date.UTC(2025, 11, 31, 23)) lunares.push({ ...dl, etiqueta: fD.format(new Date(dl.empieza)) });
}

// Días civiles de Madrid de 2026: de medianoche a medianoche.
const civiles = [];
const medianoche = (y, m, dd) => {
  // la medianoche de Madrid de esa fecha: +1 h en invierno, +2 h en verano
  for (const h of [23, 22]) {
    const ms = Date.UTC(y, m, dd - 1, h);
    if (fD.format(new Date(ms)) === `${y}-${String(m + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
      && fD.format(new Date(ms - 1)) !== fD.format(new Date(ms))) return ms;
  }
  throw new Error('sin medianoche');
};
for (let x = Date.UTC(2026, 0, 1, 12); x < Date.UTC(2027, 0, 1); x += 86400e3) {
  const [y, m, dd] = fD.format(new Date(x)).split('-').map(Number);
  const e = medianoche(y, m - 1, dd);
  const sig = new Date(Date.UTC(y, m - 1, dd + 1));
  civiles.push({ empieza: e, termina: medianoche(sig.getUTCFullYear(), sig.getUTCMonth(), sig.getUTCDate()), etiqueta: fD.format(new Date(x)) });
}

console.log(JSON.stringify({
  carta: 'persona inventada (herramientas/datos-prueba.json)',
  puntos_natales: Object.keys(NATAL).length,
  dia_lunar_de_la_app: medir(lunares),
  dia_civil_de_madrid: medir(civiles)
}, null, 1));
