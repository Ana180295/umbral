/* flexibilidad.test.mjs — decisión 0046, 4 de diciembre de 2026.
 * Ana: la pregunta de hipermovilidad, las cinco preguntas (Hakim y Grahame
 * 2003), dentro de «Una opción para ti»; sin respuesta no se retira nada;
 * se marcan seis prácticas como final de rango.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PREGUNTAS_FLEXIBILIDAD, UMBRAL_FLEXIBILIDAD, puntuarFlexibilidad, hipermovilidadDelPerfil
} from '../app/js/flexibilidad.js';
import { candidatas } from '../app/js/seleccion.js';

const leer = (r) => readFileSync(new URL(r, import.meta.url), 'utf8');
const catalogo = JSON.parse(leer('../app/contenido/practicas.json'));

const SEIS = ['estirar_dedos', 'caida_adelante', 'girar_tronco_sentada',
              'estirar_brazos_arriba', 'postura_nino', 'piernas_pared'];

test('son cinco preguntas y el umbral es dos síes', () => {
  assert.equal(PREGUNTAS_FLEXIBILIDAD.length, 5);
  assert.equal(UMBRAL_FLEXIBILIDAD, 2);
  for (const p of PREGUNTAS_FLEXIBILIDAD) assert.ok(p.endsWith('?'), p);
});

test('dos síes o más: true; uno o ninguno: false', () => {
  assert.equal(puntuarFlexibilidad([true, true, false, false, false]), true);
  assert.equal(puntuarFlexibilidad([true, true, true, true, true]), true);
  assert.equal(puntuarFlexibilidad([false, false, false, true, false]), false);
  assert.equal(puntuarFlexibilidad([false, false, false, false, false]), false);
});

test('sin respuesta completa: null, y no se adivina lo que falta', () => {
  assert.equal(puntuarFlexibilidad(null), null);
  assert.equal(puntuarFlexibilidad(undefined), null);
  assert.equal(puntuarFlexibilidad([true, true, null, false, false]), null);
  assert.equal(puntuarFlexibilidad([true, true]), null);
  assert.equal(puntuarFlexibilidad(['sí', true, true, true, true]), null);
  assert.equal(hipermovilidadDelPerfil(null), null);
  assert.equal(hipermovilidadDelPerfil({ nacimiento: {} }), null);
  assert.equal(hipermovilidadDelPerfil({ cuestionario_flexibilidad:
    { respuestas: [true, false, true, false, false] } }), true);
});

test('las seis prácticas marcadas, y solo esas', () => {
  const marcadas = catalogo.practicas.filter((p) => p.final_de_rango === true).map((p) => p.id);
  assert.deepEqual(marcadas.sort(), [...SEIS].sort());
  for (const p of catalogo.practicas) {
    assert.ok(p.final_de_rango === undefined || p.final_de_rango === true,
      `${p.id}: final_de_rango solo puede faltar o ser true`);
  }
});

/* Contexto que deja pasar las seis: de día, energía alta, sin necesidad. */
const base = { necesidad: null, energia: 5, activacion: 2, hora: 11 };
const ids = (ctx) => candidatas(catalogo, ctx).map((p) => p.id);

test('con hipermovilidad true, las seis no salen', () => {
  const lista = ids({ ...base, hipermovilidad: true });
  for (const id of SEIS) assert.ok(!lista.includes(id), `${id} no tendría que salir`);
});

test('con false, con null o sin decir nada, las seis salen', () => {
  for (const h of [false, null, undefined]) {
    const lista = ids({ ...base, hipermovilidad: h });
    for (const id of SEIS) assert.ok(lista.includes(id), `${id} tendría que salir con ${h}`);
  }
});

test('la hipermovilidad no retira nada más', () => {
  const sin = ids({ ...base, hipermovilidad: false });
  const con = ids({ ...base, hipermovilidad: true });
  assert.deepEqual(sin.filter((id) => !con.includes(id)).sort(), [...SEIS].sort());
});

test('el módulo de prácticas pasa la hipermovilidad al filtro', () => {
  const src = leer('../app/js/registro-practica.js');
  const ctx = src.slice(src.indexOf('function contexto()'), src.indexOf('function revisar()'));
  assert.match(ctx, /hipermovilidad/);
  assert.match(src, /cuestionario_flexibilidad/);
});

test('construir el calendario no borra las respuestas de flexibilidad', () => {
  const html = leer('../app/index.html');
  const i = html.indexOf('botonConstruir.addEventListener');
  const tramo = html.slice(i, html.indexOf('await refrescarCalendario();', i));
  assert.match(tramo, /cuestionario_flexibilidad:\s*anterior\?\.cuestionario_flexibilidad/);
});

test('index.html deja leer y guardar el perfil al módulo de prácticas', () => {
  const html = leer('../app/index.html');
  assert.match(html, /window\.leerPerfilLocal = leerPerfilLocal;/);
  assert.match(html, /window\.guardarPerfilLocal = guardarPerfilLocal;/);
  assert.match(html, /new Event\("umbral:db-lista"\)/);
});

test('el service worker precarga flexibilidad.js', () => {
  assert.match(leer('../app/sw.js'), /'\.\/js\/flexibilidad\.js'/);
});
