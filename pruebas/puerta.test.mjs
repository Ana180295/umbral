/* puerta.test.mjs — decisión 0044, 2 de diciembre de 2026.
 * Ana: los tránsitos al bloque A, debajo del zodiaco tropical; y «caparlo
 * todo para que no se pueda ver sin anotar», aunque «ahora mismo, para las
 * pruebas, mejor dejarlo todo abierto». Se prueba el renderizador real de
 * index.html, recortado del propio archivo, con la puerta en los dos
 * estados (window.PUERTA_DEL_DIA) y con el mismo doble mínimo de `document`
 * que nivel2.test.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

globalThis.Astronomy = createRequire(import.meta.url)('../app/js/vendor/astronomy.browser.min.js');
const D = await import('../app/js/dia.js');
const { diaLunar, observador } = await import('../app/js/luna.js');
const { FUENTES, ESTADOS_VISIBLES } = await import('../app/js/fuentes.js');
const DIA = diaLunar(Date.UTC(2026, 10, 20, 12), observador({ lat: 39.005556, lon: -1.862222, altitud: 674 }));

function nodoFalso() {
  return {
    hidden: false, checked: false, hijos: [], html: '', className: '',
    set innerHTML(v) { this.html = String(v); this.hijos = []; },
    get innerHTML() { return this.html; },
    appendChild(h) { this.hijos.push(h); return h; },
    prepend(h) { this.hijos.unshift(h); return h; }
  };
}

const html = fs.readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
function pintar(puerta, enElDiaDeHoy, abiertoAMano) {
  const i = html.indexOf('<script>\n"use strict";');
  const src = html.slice(i + '<script>'.length, html.indexOf('</script>', i));
  const cuerpo = src.slice(src.indexOf('/* --- Las tradiciones: fuentes.js'), src.indexOf('casillaCerrarDia.addEventListener'));
  const A = nodoFalso(), B = nodoFalso(), envoltorio = nodoFalso(), casilla = nodoFalso();
  const ventana = { ...D, FUENTES, ESTADOS_VISIBLES, PUERTA_DEL_DIA: puerta };
  const { pintarTradiciones } = new Function('document', 'window', 'ZONA', 'zonaBloqueA', 'zonaBloqueB',
    'casillaCierreEnvoltorio', 'casillaCerrarDia', 'diaAbiertoManualmente', cuerpo + '\nreturn { pintarTradiciones };')(
    { createElement: nodoFalso }, ventana, 'Europe/Madrid', A, B, envoltorio, casilla, abiertoAMano);
  pintarTradiciones(DIA.empieza, DIA, enElDiaDeHoy);
  return { A, B, envoltorio };
}

test('1 — abierta (ahora, para las pruebas): hoy se ve todo y no sale la casilla', () => {
  const r = pintar('abierta', true, false);
  assert.equal(r.A.hidden, false);
  assert.equal(r.B.hidden, false);
  assert.equal(r.envoltorio.hidden, true);
});

test('2 — sin decir nada, la puerta está abierta', () => {
  const r = pintar(undefined, true, false);
  assert.equal(r.A.hidden, false);
  assert.equal(r.B.hidden, false);
});

test('3 — cerrada: hoy no se ve nada, ni el A ni el B, hasta marcar la casilla', () => {
  const cerrado = pintar('cerrada', true, false);
  assert.equal(cerrado.A.hidden, true);
  assert.equal(cerrado.B.hidden, true);
  assert.equal(cerrado.envoltorio.hidden, false, 'la casilla está para poder abrir');
  const abierto = pintar('cerrada', true, true);
  assert.equal(abierto.A.hidden, false);
  assert.equal(abierto.B.hidden, false);
});

test('4 — cerrada: un día que no es hoy se ve, sin casilla', () => {
  const r = pintar('cerrada', false, false);
  assert.equal(r.A.hidden, false);
  assert.equal(r.B.hidden, false);
  assert.equal(r.envoltorio.hidden, true);
});

test('5 — el hueco de los tránsitos va en el bloque A, justo después del zodiaco tropical', () => {
  const { A } = pintar('abierta', false, false);
  const i = A.hijos.findIndex((h) => /Zodiaco tropical/.test(h.html));
  assert.ok(i !== -1, 'el zodiaco tropical está en el bloque A');
  const hueco = A.hijos[i + 1];
  assert.ok(hueco && hueco.html === '' && hueco.hijos.length === 0, 'el siguiente es el hueco, vacío hasta que llega el perfil');
  assert.equal(FUENTES.transitos.bloque, 'A');
});

test('6 — la casilla, al marcarla, abre los dos bloques', () => {
  const trozo = html.slice(html.indexOf('casillaCerrarDia.addEventListener'), html.indexOf('casillaCerrarDia.addEventListener') + 400);
  assert.match(trozo, /zonaBloqueA\.hidden = !diaAbiertoManualmente/);
  assert.match(trozo, /zonaBloqueB\.hidden = !diaAbiertoManualmente/);
});
