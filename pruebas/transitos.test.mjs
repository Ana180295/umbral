/* transitos.test.mjs — decisión 0041, 27 de noviembre de 2026.
 * Las líneas de tránsito del bloque B: cada tránsito exacto, el día en que
 * es exacto, contando la Luna. Persona inventada de herramientas/datos-prueba.json.
 *
 * Lo que sostiene los números no es este fichero sino pruebas/jpl.test.mjs
 * (las longitudes, contra JPL Horizons). Aquí se comprueba que la búsqueda
 * de los pasos no pierde ninguno, no se inventa ninguno y los pone en su
 * día y a su hora.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

globalThis.Astronomy = createRequire(import.meta.url)('../app/js/vendor/astronomy.browser.min.js');
const C = await import('../app/js/carta.js');
const T = await import('../app/js/cielo.js');
const P = await import('../app/js/perfil.js');

const d = JSON.parse(readFileSync(new URL('../herramientas/datos-prueba.json', import.meta.url), 'utf8'));
const nac = (precision_hora, hora) => P.construirPerfilNacimiento({
  fecha: d.fecha, hora, precision_hora, zona: d.zona, lat: d.lat, lon: d.lon, altitud: d.altitud, localidad: d.lugar
});
const k = P.cartaDelPerfil(nac('exacta', d.hora)).carta;
const NATAL = Object.fromEntries(Object.entries(k.cuerpos).map(([c, v]) => [c, v.longitud]));
NATAL.ASC = k.angulos.ASC;
NATAL.MC = k.angulos.MC;

const H = 3600e3;
const clave = (e) => `${e.transita} ${e.aspecto} ${e.natal}`;
const desviacionEn = (e) => {
  const signos = { conjunción: [0], sextil: [60, 300], cuadratura: [90, 270], trígono: [120, 240], oposición: [180] }[e.aspecto];
  const l = C.longitudTropical(e.transita, e.instante);
  return Math.min(...signos.map((t) => Math.abs((((l - NATAL[e.natal] - t) % 360) + 540) % 360 - 180)));
};

test('1 — todo 2026 en días civiles de Madrid: lo mismo, día a día, que la medida independiente del 19-21 de noviembre', () => {
  const M = JSON.parse(readFileSync(new URL('./datos/transitos-2026-medida-independiente.json', import.meta.url), 'utf8')).dias;
  const todos = C.transitosExactos(NATAL, Date.UTC(2025, 11, 31, 23), Date.UTC(2026, 11, 31, 23));
  assert.equal(todos.length, 1828);
  const fD = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
  const mios = {};
  for (const e of todos) (mios[fD.format(new Date(e.instante))] ??= []).push(clave(e));
  for (const [dia, lista] of Object.entries(M)) {
    assert.deepEqual((mios[dia] ?? []).sort(), lista, dia);
  }
  const vacios = Object.keys(M).filter((x) => !mios[x]);
  assert.deepEqual(vacios, ['2026-01-18', '2026-07-01'], 'los dos días sin ningún tránsito exacto');
});

test('2 — contra un barrido minuto a minuto: ningún paso perdido ni sobrante, y a menos de un minuto', () => {
  /* Tres días: uno corriente; el de la estación directa de Mercurio (13 de
     noviembre de 2026, hacia las 16 UTC, medida con este motor), cuando
     casi no se mueve; y el 20 de febrero, con Saturno y Neptuno a menos de
     0,1° uno del otro. */
  for (const inicio of [Date.UTC(2026, 10, 20, 23), Date.UTC(2026, 10, 13, 4), Date.UTC(2026, 1, 20, 0)]) {
    const fin = inicio + 24 * H;
    const rapido = C.transitosExactos(NATAL, inicio, fin);
    const lento = [];
    for (const cuerpo of C.CUERPOS) {
      const L = [];
      for (let t = inicio; t <= fin; t += 60e3) L.push([t, C.longitudTropical(cuerpo, t)]);
      for (const [punto, ln] of Object.entries(NATAL)) for (const [theta, aspecto] of [[0, 'conjunción'], [60, 'sextil'], [300, 'sextil'], [90, 'cuadratura'], [270, 'cuadratura'], [120, 'trígono'], [240, 'trígono'], [180, 'oposición']]) {
        for (let i = 1; i < L.length; i++) {
          const f = (l) => (((l - ln - theta) % 360) + 540) % 360 - 180;
          const a = f(L[i - 1][1]), b = f(L[i][1]);
          if ((a < 0) !== (b < 0) && Math.abs(a - b) < 90) lento.push({ k: `${cuerpo} ${aspecto} ${punto}`, t: L[i][0] });
        }
      }
    }
    assert.deepEqual(rapido.map(clave).sort(), lento.map((x) => x.k).sort(), new Date(inicio).toISOString());
    for (const e of rapido) {
      const l = lento.find((x) => x.k === clave(e));
      assert.ok(l.t - 60e3 <= e.instante && e.instante <= l.t, `${clave(e)}: dentro del minuto del barrido`);
    }
  }
});

test('3 — en el instante que da, el aspecto es exacto (a menos de una millonésima de grado)', () => {
  const dia = C.transitosExactos(NATAL, Date.UTC(2026, 10, 20, 14), Date.UTC(2026, 10, 21, 14, 30));
  assert.ok(dia.length >= 5);
  for (const e of dia) assert.ok(desviacionEn(e) < 1e-6, `${clave(e)}: ${desviacionEn(e)}°`);
});

test('4 — el intervalo es [inicio, fin): un paso justo en el borde cuenta en el día que empieza', () => {
  const dia = C.transitosExactos(NATAL, Date.UTC(2026, 10, 20, 0), Date.UTC(2026, 10, 22, 0));
  const e = dia[2];
  const antes = C.transitosExactos(NATAL, e.instante - 6 * H, e.instante);
  const despues = C.transitosExactos(NATAL, e.instante, e.instante + 6 * H);
  assert.ok(!antes.some((x) => clave(x) === clave(e)), 'no entra en el día que acaba en su instante');
  assert.ok(despues.some((x) => clave(x) === clave(e) && x.instante === e.instante), 'entra en el que empieza');
});

test('5 — la rejilla va atada al reloj: el mismo paso da el mismo milisegundo se mire desde donde se mire', () => {
  const a = C.transitosExactos(NATAL, Date.UTC(2026, 10, 20, 15, 6, 6, 123), Date.UTC(2026, 10, 21, 15, 31, 42, 7));
  const b = C.transitosExactos(NATAL, Date.UTC(2026, 10, 20, 18, 17, 0, 1), Date.UTC(2026, 10, 21, 9, 0, 0, 999));
  assert.ok(b.length >= 3);
  for (const e of b) assert.equal(a.find((x) => clave(x) === clave(e)).instante, e.instante, clave(e));
});

test('6 — los cinco aspectos, con los dos sextiles, cuadraturas y trígonos; el ángulo va de 0 a 180', () => {
  const ano = C.transitosExactos(NATAL, Date.UTC(2026, 0, 1), Date.UTC(2026, 1, 1));
  assert.deepEqual([...new Set(ano.map((e) => e.aspecto))].sort(), ['conjunción', 'cuadratura', 'oposición', 'sextil', 'trígono']);
  const angulo = { conjunción: 0, sextil: 60, cuadratura: 90, trígono: 120, oposición: 180 };
  for (const e of ano) assert.equal(e.angulo, angulo[e.aspecto]);
  /* La Luna da cada mes la vuelta entera: hace las dos cuadraturas a cada punto. */
  assert.equal(ano.filter((e) => e.transita === 'Moon' && e.natal === 'Sun' && e.aspecto === 'cuadratura').length, 2);
  assert.equal(ano.filter((e) => e.transita === 'Moon' && e.natal === 'Sun' && e.aspecto === 'sextil').length, 2);
});

test('7 — Quirón fuera de 1900-2100 no da líneas ni rompe; un intervalo al revés sí rompe', () => {
  const r = C.transitosExactos(NATAL, Date.UTC(1890, 0, 1), Date.UTC(1890, 0, 3));
  assert.ok(r.length > 0);
  assert.ok(!r.some((e) => e.transita === 'Chiron'));
  assert.throws(() => C.transitosExactos(NATAL, 10, 10), /posterior/);
  assert.throws(() => C.transitosEnVentana({}, 10, 5), /posterior/);
});

test('8 — transitosDelDia: con hora exacta, los 13 puntos con nombre; sin dato, nada', () => {
  const r = T.transitosDelDia(nac('exacta', d.hora), Date.UTC(2026, 10, 20, 14, 6, 6), Date.UTC(2026, 10, 21, 14, 31, 42));
  assert.equal(r.estado, 'exacta');
  assert.deepEqual(r.lineas.map((x) => `${x.nombre_transita} ${x.aspecto} ${x.nombre_natal}`), [
    'Luna sextil Neptuno', 'Luna conjunción Medio Cielo', 'Sol cuadratura Luna', 'Luna sextil Saturno',
    'Luna trígono Plutón', 'Luna trígono Marte', 'Luna cuadratura Sol'
  ]);
  assert.equal(T.NOMBRES_NATALES.ASC, 'Ascendente');
  assert.equal(T.transitosDelDia(nac('desconocida', null), 0, H).estado, 'sin_dato');
});

test('9 — con franja: lo seguro sale con cualquier hora de la franja; lo que sale con alguna hora, sale', () => {
  const inicio = Date.UTC(2026, 10, 20, 14, 6, 6), fin = Date.UTC(2026, 10, 21, 14, 31, 42);
  const fr = T.transitosDelDia(nac('franja', '06:00'), inicio, fin);
  assert.equal(fr.estado, 'franja');
  assert.ok(!fr.lineas.some((x) => x.natal === 'ASC' || x.natal === 'MC'), 'sin ángulos (0030)');
  const conHora = ['06:00', '07:30', '08:59'].map((h) => T.transitosDelDia(nac('exacta', h), inicio, fin).lineas);
  for (const x of fr.lineas.filter((l) => l.seguro)) {
    for (const lineas of conHora) {
      const e = lineas.find((l) => clave(l) === clave(x));
      assert.ok(e, `${clave(x)} es segura y falta con alguna hora`);
      assert.ok(x.instante.entre[0] <= e.instante && e.instante <= x.instante.entre[1], `${clave(x)}: dentro de su «entre»`);
    }
  }
  for (const lineas of conHora) for (const e of lineas.filter((l) => l.natal !== 'ASC' && l.natal !== 'MC')) {
    assert.ok(fr.lineas.some((l) => clave(l) === clave(e)), `${clave(e)} sale con una hora de la franja y no en la franja`);
  }
  const noSeguras = fr.lineas.filter((l) => !l.seguro);
  assert.ok(noSeguras.length > 0 && noSeguras.every((l) => l.instante === null), 'lo que depende de la hora no da hora');
  assert.ok(fr.lineas.findIndex((l) => !l.seguro) > fr.lineas.findLastIndex((l) => l.seguro), 'primero lo seguro');
});

test('10 — con franja, un cuerpo lento que está DENTRO del arco natal todo el día también sale, como no seguro', () => {
  /* La Luna natal se mueve ~1,7° en la franja de 06:00 a 09:00. Se busca un
     día de 2026 en que un cuerpo lento esté entero dentro de ese arco (más el
     ángulo de un aspecto) sin tocar ningún extremo: ninguno de los dos
     extremos tiene paso ese día, pero alguna hora de la franja sí. */
  const kf = P.cartaDelPerfil(nac('franja', '06:00')).carta;
  const arco = kf.cuerpos.Moon.longitud;
  let encontrado = null;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1) && !encontrado; t += 86400e3) {
    const r = C.transitosEnVentana({ Moon: arco }, t, t + 86400e3);
    const sinExtremos = r.find((l) => !l.seguro
      && !C.transitosExactos({ a: arco.desde, b: arco.hasta }, t, t + 86400e3).some((e) => e.transita === l.transita && e.aspecto === l.aspecto));
    if (sinExtremos) encontrado = { t, l: sinExtremos };
  }
  assert.ok(encontrado, 'en 2026 hay algún día así');
  const ms = encontrado.t + 12 * H;
  const lon = C.longitudTropical(encontrado.l.transita, ms);
  const conAngulo = [encontrado.l.angulo, 360 - encontrado.l.angulo].map((a) => C.norm(lon - a));
  const [lo, hi] = [Math.min(arco.desde, arco.hasta), Math.max(arco.desde, arco.hasta)];
  assert.ok(conAngulo.some((x) => x >= lo && x <= hi), 'ese día el cuerpo, menos el aspecto, está dentro del arco');
});

/* --- añadida tras la ronda de mutación del 27 de noviembre ----------- */
/* Quitar los dos bordes del intervalo de lo recorrido no rompía nada: en
   un día entero las horas de dentro ya cubren casi todo. Un intervalo
   corto, metido dentro de una sola hora, sí lo nota. */
test('11 — un arco de anchura cero da lo mismo que la hora exacta, también en un intervalo de minutos', () => {
  const inicio = Date.UTC(2026, 10, 20, 14, 6, 6), fin = Date.UTC(2026, 10, 21, 14, 31, 42);
  const exactos = C.transitosExactos({ Sun: NATAL.Sun, Moon: NATAL.Moon }, inicio, fin);
  const cero = C.transitosEnVentana({ Sun: { desde: NATAL.Sun, hasta: NATAL.Sun }, Moon: { desde: NATAL.Moon, hasta: NATAL.Moon } }, inicio, fin);
  assert.deepEqual(cero.map(clave), exactos.map(clave));
  assert.ok(cero.every((l) => l.seguro));
  for (const l of cero) assert.equal(l.instante.entre[0], exactos.find((e) => clave(e) === clave(l)).instante);
  const e = exactos[0];
  const corto = C.transitosEnVentana({ [e.natal]: { desde: NATAL[e.natal], hasta: NATAL[e.natal] } }, e.instante - 5 * 60e3, e.instante + 5 * 60e3);
  assert.deepEqual(corto.map(clave), [clave(e)]);
});

/* --- decisión 0042, 30 de noviembre: qué se enseña y con qué frase ------ */
const horaMadrid = (ms) => new Date(ms).toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
const LUNA = await import('../app/js/luna.js');
const OBS = LUNA.observador({ lat: 39.005556, lon: -1.862222, altitud: 674 });
const diaDe = (ms) => LUNA.diaLunar(ms, OBS);

test('12 — la regla de Ana: primero tu Sol, tu Luna o tu Ascendente; a igualdad, lo más lento; dos, en orden de hora', () => {
  const frases = (ms, precision = 'exacta', hora = d.hora) => {
    const dl = diaDe(ms);
    return T.elegirLineas(T.transitosDelDia(nac(precision, hora), dl.empieza, dl.termina).lineas).map((l) => T.fraseDeLinea(l, horaMadrid));
  };
  /* 17 de noviembre: cinco tránsitos. Gana el único a un punto personal (la
     Luna sobre tu Luna) y, entre los demás, el más lento (Urano). */
  assert.deepEqual(frases(Date.UTC(2026, 10, 17, 18)), [
    'Hoy, a las 17:25, Urano forma una conjunción con tu Venus.',
    'Hoy, a las 19:35, la Luna forma una conjunción con tu Luna.'
  ]);
  /* 21 de noviembre: nueve. Dos tocan puntos personales (tu Ascendente, tu
     Luna); Júpiter, más lento, se queda fuera porque toca tu Mercurio. */
  assert.deepEqual(frases(Date.UTC(2026, 10, 21, 18)), [
    'Hoy, a las 20:29, la Luna forma un sextil menguante con tu Ascendente.',
    'Hoy, a las 14:22, Marte forma una oposición con tu Luna.'
  ]);
  /* 14 de noviembre: ninguno exacto con la hora exacta; con franja, una dudosa. */
  assert.deepEqual(frases(Date.UTC(2026, 10, 14, 18)), []);
  assert.deepEqual(frases(Date.UTC(2026, 10, 14, 18), 'franja', '06:00'), [
    'Puede que hoy Urano forme una conjunción con tu Venus: depende de tu hora de nacimiento, que no es exacta.'
  ]);
});

test('13 — las frases: artículo de cada aspecto, «entre» con franja, una hora si coinciden, y sin «Hoy» otro día', () => {
  const base = { transita: 'Moon', natal: 'Sun', instante: Date.UTC(2026, 10, 20, 13, 48) };
  const f = (l, esHoy) => T.fraseDeLinea({ ...base, ...l }, horaMadrid, esHoy);
  assert.equal(f({ aspecto: 'cuadratura' }), 'Hoy, a las 14:48, la Luna forma una cuadratura con tu Sol.');
  assert.equal(f({ aspecto: 'conjunción' }), 'Hoy, a las 14:48, la Luna forma una conjunción con tu Sol.');
  assert.equal(f({ aspecto: 'oposición' }), 'Hoy, a las 14:48, la Luna forma una oposición con tu Sol.');
  assert.equal(f({ aspecto: 'trígono', transita: 'Sun', natal: 'MC' }), 'Hoy, a las 14:48, el Sol forma un trígono con tu Medio Cielo.');
  assert.equal(f({ aspecto: 'sextil', transita: 'Chiron', natal: 'ASC' }, false), 'A las 14:48, Quirón forma un sextil con tu Ascendente.');
  const a = Date.UTC(2026, 10, 20, 13, 10), b = Date.UTC(2026, 10, 20, 13, 52);
  assert.equal(f({ aspecto: 'trígono', seguro: true, instante: { entre: [a, b] } }), 'Hoy, entre las 14:10 y las 14:52, la Luna forma un trígono con tu Sol.');
  assert.equal(f({ aspecto: 'trígono', seguro: true, instante: { entre: [a, a + 20e3] } }), 'Hoy, a las 14:10, la Luna forma un trígono con tu Sol.');
  assert.equal(f({ aspecto: 'trígono', seguro: true, instante: null }), 'Hoy la Luna forma un trígono con tu Sol.');
  assert.equal(f({ aspecto: 'sextil', seguro: false, instante: null }, false),
    'Puede que ese día la Luna forme un sextil con tu Sol: depende de tu hora de nacimiento, que no es exacta.');
});

test('14 — a igualdad, la segura antes que la dudosa', () => {
  const l = (transita, natal, seguro, t) => ({ transita, natal, aspecto: 'sextil', seguro, instante: seguro ? { entre: [t, t] } : null });
  const r = T.elegirLineas([l('Moon', 'Sun', false, 0), l('Moon', 'Moon', true, 5e3), l('Moon', 'Venus', true, 1e3)]);
  assert.deepEqual(r.map((x) => x.natal), ['Moon', 'Sun']);
});

/* Desde la 0044 (2 de diciembre) van al bloque A, en el hueco que deja el
   zodiaco tropical; lo que las protegía en el B lo protege ahora la puerta
   del día (pruebas/puerta.test.mjs). */
test('15 — en la app, las líneas van al hueco del bloque A, nunca al B', () => {
  const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
  const cuerpo = html.slice(html.indexOf('async function pintarTransitos'), html.indexOf('casillaCerrarDia.addEventListener'));
  assert.match(cuerpo, /\(hueco \|\| zonaBloqueA\)\.appendChild\(construirFichaDeTransitos\(/);
  assert.doesNotMatch(cuerpo, /zonaBloqueB/);
});

test('16 — con el día lunar pasado de fecha, el día de la semana se dice una vez', () => {
  const hora = (ms) => `${horaMadrid(ms)} del viernes`;
  const a = Date.UTC(2026, 10, 27, 14, 4), b = Date.UTC(2026, 10, 27, 16, 9);
  assert.equal(T.fraseDeLinea({ transita: 'Mercury', natal: 'Sun', aspecto: 'trígono', seguro: true, instante: { entre: [a, b] } }, hora, false),
    'Entre las 15:04 y las 17:09 del viernes, Mercurio forma un trígono con tu Sol.');
  assert.equal(T.fraseDeLinea({ transita: 'Mercury', natal: 'Sun', aspecto: 'trígono', instante: a }, hora, true),
    'Hoy, a las 15:04 del viernes, Mercurio forma un trígono con tu Sol.');
});

/* --- decisión 0043, 1 de diciembre: creciente o menguante, y qué significa -- */
const S = await import('../app/js/significados.js');

test('17 — creciente si el cuerpo va por delante del punto natal (hasta 180°), menguante si va por detrás', () => {
  const lineas = C.transitosExactos(NATAL, Date.UTC(2026, 0, 1), Date.UTC(2026, 2, 1));
  assert.ok(lineas.length > 100);
  for (const e of lineas) {
    const sep = (((C.longitudTropical(e.transita, e.instante) - NATAL[e.natal]) % 360) + 360) % 360;
    if (e.angulo === 0 || e.angulo === 180) { assert.equal(e.fase, null, clave(e)); continue; }
    assert.equal(e.fase, Math.abs(sep - e.angulo) < 1e-5 ? 'creciente' : 'menguante', `${clave(e)} a ${sep}°`);
    if (e.fase === 'menguante') assert.ok(Math.abs(sep - (360 - e.angulo)) < 1e-5, clave(e));
  }
  assert.deepEqual([...new Set(lineas.map((e) => e.fase))].sort(), ['creciente', 'menguante', null].sort());
});

test('18 — los textos: solo las parejas con texto propio; aspecto, fase y pareja, en ese orden', () => {
  const t = 0;
  /* La Luna con tu Sol, cuadratura creciente: el cuarto creciente. */
  const a = S.significadosDeTransitos([{ transita: 'Moon', natal: 'Sun', aspecto: 'cuadratura', angulo: 90, fase: 'creciente', instante: t }]);
  assert.deepEqual(a.bloques[0].parrafos.map((p) => p.titulo), ['Cuadratura', 'Creciente', 'La Luna y tu Sol']);
  assert.equal(a.bloques[0].titulo, 'La Luna en cuadratura creciente con tu Sol');
  assert.match(a.bloques[0].parrafos[1].texto, /va 90° por delante de tu Sol/);
  assert.match(a.bloques[0].parrafos[2].texto, /cuarto creciente.*húmeda del mes lunar a la cálida/);
  assert.doesNotMatch(JSON.stringify(a.bloques), /menguante/, 'si es creciente, solo lo creciente');
  /* Menguante: lo de menguante, y nada de lo creciente. */
  const b = S.significadosDeTransitos([{ transita: 'Moon', natal: 'Sun', aspecto: 'trígono', angulo: 120, fase: 'menguante', instante: t }]);
  assert.match(b.bloques[0].parrafos[1].texto, /le quedan 120° para volver a juntarse/);
  assert.match(b.bloques[0].parrafos[2].texto, /parte seca del mes lunar/);
  assert.doesNotMatch(JSON.stringify(b.bloques), /creciente/);
  /* Sepharial: solo el paso (conjunción), sin fase. */
  const c = S.significadosDeTransitos([{ transita: 'Saturn', natal: 'Mercury', aspecto: 'conjunción', angulo: 0, fase: null, instante: t }]);
  assert.deepEqual(c.bloques[0].parrafos.map((p) => p.titulo), ['Conjunción', 'Este tránsito']);
  assert.match(c.bloques[0].parrafos[1].texto, /la tradición lo lee como melancolía/);
  /* Sin texto propio, nada: ni el aspecto suelto. */
  assert.equal(S.significadosDeTransitos([{ transita: 'Moon', natal: 'ASC', aspecto: 'sextil', angulo: 60, fase: 'menguante', instante: t }]), null);
  assert.equal(S.significadosDeTransitos([{ transita: 'Saturn', natal: 'Mercury', aspecto: 'cuadratura', angulo: 90, fase: 'creciente', instante: t }]), null);
  /* Dos líneas, una con texto: un bloque, con su índice; fuentes sin repetir. */
  const d = S.significadosDeTransitos([
    { transita: 'Moon', natal: 'ASC', aspecto: 'sextil', angulo: 60, fase: 'creciente', instante: t },
    { transita: 'Moon', natal: 'Sun', aspecto: 'oposición', angulo: 180, fase: null, instante: t }
  ]);
  assert.equal(d.bloques.length, 1);
  assert.equal(d.bloques[0].indice, 1);
  assert.match(d.bloques[0].parrafos.at(-1).texto, /luna llena/);
  assert.equal(new Set(d.fuentes).size, d.fuentes.length);
});

test('19 — en lo visible, ni autores, ni salud, ni sucesos: solo carácter y ánimo', () => {
  const todas = [];
  for (const transita of C.CUERPOS) for (const natal of [...C.CUERPOS, 'ASC', 'MC'])
    for (const [aspecto, angulo, fase] of [['conjunción', 0, null], ['sextil', 60, 'creciente'], ['sextil', 60, 'menguante'], ['cuadratura', 90, 'creciente'], ['cuadratura', 90, 'menguante'], ['trígono', 120, 'creciente'], ['trígono', 120, 'menguante'], ['oposición', 180, null]]) {
      const r = S.significadosDeTransitos([{ transita, natal, aspecto, angulo, fase, instante: 0 }]);
      if (r) todas.push(r);
    }
  /* 8 combinaciones Luna-Sol + 8 pasos de Sepharial. */
  assert.equal(todas.length, 16);
  const visible = JSON.stringify(todas.map((r) => r.bloques));
  assert.doesNotMatch(visible, /Ptolomeo|Sepharial|Rudhyar|Heindel|Biruni|Lilly|Hand\b/);
  assert.doesNotMatch(visible, /salud|enferm|muert|duelo|pérdida|accidente|traici/i);
});
