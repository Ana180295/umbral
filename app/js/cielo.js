/* =====================================================================
   Umbral — «Tu cielo»  ·  app/js/cielo.js

   La carta natal en la forma que pinta la pantalla «Tu cielo» (decisión
   0038). No calcula nada por su cuenta: todo sale de cartaDelPerfil
   (perfil.js) y de carta.js. Aquí solo se elige qué se enseña y se
   escribe en texto: grados y minutos, signos, casas, aspectos.

   No toca el DOM: la pantalla vive en index.html. Así se puede probar en
   node (pruebas/tu-cielo.test.mjs).

   TRES CASOS, los mismos de cartaDelPerfil:
   · hora exacta  — todo, con las casas de los seis sistemas;
   · franja       — los dos extremos de la ventana (decisión 0030): lo que
                    cambia dentro sale como «entre … y …», y sin Ascendente,
                    Medio Cielo ni casas;
   · sin dato     — nada: no se supone ninguna hora.
   ===================================================================== */

import { cartaDelPerfil, ventanaDeNacimiento } from './perfil.js';
import { NOMBRES, SIGNOS, norm, cumpleanosLunar, transitosExactos, transitosEnVentana } from './carta.js';

/* Decisión 0038: por defecto, el sistema más usado. */
export const SISTEMA_POR_DEFECTO = 'Placidus';
/* El orden de los botones: de los más antiguos a los más modernos, el
   mismo en que los da carta.js. */
export const ORDEN_SISTEMAS = ['Signos enteros', 'Iguales', 'Porfirio', 'Placidus', 'Regiomontano', 'Campano'];

/* 17°13′ Cáncer. Los minutos se truncan, no se redondean: 17°59′50″ es
   17°59′, nunca 18°00′, que ya sería otro grado (y quizá otro signo). */
function partes(longitud) {
  const x = norm(longitud);
  const s = Math.floor(x / 30);
  const resto = x - 30 * s;
  let g = Math.floor(resto);
  let m = Math.floor((resto - g) * 60 + 1e-9);
  if (m === 60) { g += 1; m = 0; }
  return { grados: `${g}°${String(m).padStart(2, '0')}′`, signo: SIGNOS[s] };
}
export function posicion(longitud) {
  const p = partes(longitud);
  return `${p.grados} ${p.signo}`;
}

/* Los dos extremos de una franja, del primero al segundo en el tiempo
   (si el cuerpo va retrógrado, el segundo es menor). Con el mismo signo
   no se repite: «entre 17°13′ y 17°20′ Cáncer». */
export function rango(desde, hasta) {
  const a = partes(desde), b = partes(hasta);
  if (a.grados === b.grados && a.signo === b.signo) return `${a.grados} ${a.signo}`;
  if (a.signo === b.signo) return `entre ${a.grados} y ${b.grados} ${a.signo}`;
  return `entre ${a.grados} ${a.signo} y ${b.grados} ${b.signo}`;
}

const coma = (x, dec) => x.toFixed(dec).replace('.', ',');

/* Un valor de cartaEnVentana es el valor, o { entre: [a, b] } si cambia
   dentro de la ventana. */
const esEntre = (v) => v !== null && typeof v === 'object' && Array.isArray(v.entre);
const textoDe = (v, f) => (esEntre(v) ? `entre ${f(v.entre[0])} y ${f(v.entre[1])}` : f(v));

const textoNakshatra = (n) => `${n.nombre}, pada ${n.pada}`;
const textoTithi = (t) => `${t.numero} de 30 (${t.paksha})`;
const textoFase = (r) => r.nombre;

function textoAspecto(a) {
  return { a: NOMBRES[a.a], b: NOMBRES[a.b], tipo: a.aspecto ?? a.tipo };
}

export function tuCielo(nacimiento, ahoraMs) {
  const r = cartaDelPerfil(nacimiento);
  if (r.estado === 'sin_dato') return { estado: 'sin_dato' };
  const k = r.carta;

  if (r.estado === 'exacta') {
    const sistemas = ORDEN_SISTEMAS.filter((s) => k.casas[s]);
    const cuerpos = Object.entries(k.cuerpos).map(([id, c]) => ({
      id,
      nombre: NOMBRES[id],
      tropical: posicion(c.longitud),
      sidereo: posicion(c.longitud - k.ayanamsa),
      retrogrado: c.retrogrado === true,
      casa: Object.fromEntries(sistemas.map((s) => [s, k.casas[s].de[id]]))
    }));
    const cumple = cumpleanosLunar(k.instante, ahoraMs);
    return {
      estado: 'exacta',
      instante: k.instante,
      cuerpos,
      ascendente: posicion(k.angulos.ASC),
      medio_cielo: posicion(k.angulos.MC),
      sistemas,
      sistema_por_defecto: sistemas.includes(SISTEMA_POR_DEFECTO) ? SISTEMA_POR_DEFECTO : sistemas[0],
      cuspides: Object.fromEntries(sistemas.map((s) => [s, k.casas[s].cuspides.map(posicion)])),
      aspectos: k.aspectos.slice().sort((p, q) => p.orbe - q.orbe)
        .map((a) => ({ ...textoAspecto(a), orbe: coma(a.orbe, 1) + '°' })),
      paralelos: k.paralelos.slice().sort((p, q) => p.orbe - q.orbe)
        .map((a) => ({ ...textoAspecto(a), orbe: coma(a.orbe, 2) + '°' })),
      nakshatra: textoNakshatra(k.nakshatra),
      tithi: textoTithi(k.rejillas.tithi),
      fase: textoFase(k.rejillas.rudhyar),
      cumpleanos_lunar: cumple ? cumple.instante : null
    };
  }

  /* Franja: los dos extremos. */
  const v = ventanaDeNacimiento(nacimiento);
  const cuerpos = Object.entries(k.cuerpos).map(([id, c]) => {
    return {
      id,
      nombre: NOMBRES[id],
      tropical: rango(c.longitud.desde, c.longitud.hasta),
      sidereo: rango(c.longitud.desde - k.ayanamsa.desde, c.longitud.hasta - k.ayanamsa.hasta),
      retrogrado: esEntre(c.retrogrado) ? 'cambia' : c.retrogrado === true
    };
  });
  /* El cumpleaños lunar depende del ángulo Luna-Sol al nacer, que en 3 h se
     mueve ~1,5°: se da el de los dos extremos, ordenados. */
  /* El segundo se busca junto al primero, no desde «ahora»: si «ahora» cayera
     entre los dos, uno saldría en la lunación siguiente. */
  const c0 = cumpleanosLunar(v.inicio, ahoraMs);
  const c1 = c0 ? cumpleanosLunar(v.fin, c0.instante - 2 * 86400e3) : null;
  const cumple = c0 && c1 ? [Math.min(c0.instante, c1.instante), Math.max(c0.instante, c1.instante)] : null;
  const marca = (a, dec) => ({ ...textoAspecto(a), orbe: coma(a.orbe_min, dec) + '°', seguro: a.seguro });
  return {
    estado: 'franja',
    ventana: { inicio: v.inicio, fin: v.fin },
    cuerpos,
    motivo_sin_angulos: k.motivo_sin_angulos,
    aspectos: k.aspectos.map((a) => marca(a, 1)),
    paralelos: k.paralelos.map((a) => marca(a, 2)),
    nakshatra: textoDe(k.nakshatra, textoNakshatra),
    tithi: textoDe(k.rejillas.tithi, textoTithi),
    fase: textoDe(k.rejillas.rudhyar, textoFase),
    cumpleanos_lunar: cumple
  };
}

/* ---------------------------------------------------------------------
   LAS LÍNEAS DE TRÁNSITO DE UN DÍA — decisión 0041
   Ana, 27 de noviembre de 2026: cuentan las de la Luna, y cada tránsito
   sale solo el día en que es exacto. El día es el que pase quien llame
   (en la pantalla `dia`, el día lunar: dia.empieza → dia.termina). Esto
   da TODAS las del día, en orden de hora; cuántas se enseñan y cuál
   tiene preferencia no está decidido (pendiente 56) y no se decide aquí.

   Los mismos tres casos de tuCielo:
   · hora exacta — los once cuerpos natales más el Ascendente y el Medio
                   Cielo, con el instante de cada paso;
   · franja      — solo los cuerpos (0030), cada uno como el arco de los
                   dos extremos; cada línea dice si es segura (exacta hoy
                   sea cual sea la hora dentro de la franja) y, si lo es,
                   entre qué dos horas cae;
   · sin dato    — nada.
   --------------------------------------------------------------------- */
export const NOMBRES_NATALES = { ...NOMBRES, ASC: 'Ascendente', MC: 'Medio Cielo' };

const conNombres = (t) => ({ ...t, nombre_transita: NOMBRES[t.transita], nombre_natal: NOMBRES_NATALES[t.natal] });

export function transitosDelDia(nacimiento, inicioMs, finMs) {
  const r = cartaDelPerfil(nacimiento);
  if (r.estado === 'sin_dato') return { estado: 'sin_dato' };
  const k = r.carta;
  if (r.estado === 'exacta') {
    const natal = Object.fromEntries(Object.entries(k.cuerpos).map(([id, c]) => [id, c.longitud]));
    natal.ASC = k.angulos.ASC;
    natal.MC = k.angulos.MC;
    return { estado: 'exacta', lineas: transitosExactos(natal, inicioMs, finMs).map(conNombres) };
  }
  const natal = Object.fromEntries(Object.entries(k.cuerpos).map(([id, c]) => [id, c.longitud]));
  return {
    estado: 'franja',
    motivo_sin_angulos: k.motivo_sin_angulos,
    lineas: transitosEnVentana(natal, inicioMs, finMs).map(conNombres)
  };
}

/* ---------------------------------------------------------------------
   LAS LÍNEAS QUE SE ENSEÑAN — decisión 0042
   Ana, 30 de noviembre de 2026:
   1. «Dejamos primero mi Sol, Luna o Ascendente»: gana lo que toca el
      Sol, la Luna o el Ascendente natales; después el Medio Cielo; luego
      el resto. A igualdad, el cuerpo más lento. Se enseñan dos.
   2. La frase, la forma C: «Hoy, a las 14:48, la Luna forma una
      cuadratura con tu Sol». Solo el hecho calculado, sin interpretar.
   3. Con franja, «enseñamos también las dudosas, aclarando que no es
      exacto».
   Desempate que no decidió Ana y se dice aquí: a igualdad de punto y de
   lentitud, la que llega antes. Una dudosa no tiene hora, así que va
   detrás de cualquier segura (la ronda de mutación del 30 de noviembre
   lo vio: un desempate «segura antes que dudosa» no cambiaba nada).
   Las dos elegidas se enseñan en orden de hora; las dudosas, sin hora,
   al final.
   --------------------------------------------------------------------- */
const PERSONALES = ['Sun', 'Moon', 'ASC'];
const peso = (natal) => (PERSONALES.includes(natal) ? 0 : natal === 'MC' ? 1 : 2);
/* De lo más lento a lo más rápido, por grupos: los de la página de la
   exploración del 19-21 de noviembre. */
const LENTITUD = { Pluto: 0, Neptune: 0, Uranus: 0, Chiron: 1, Saturn: 2, Jupiter: 2, Mars: 3, Venus: 3, Mercury: 3, Sun: 4, Moon: 5 };
const desdeCuando = (l) => (typeof l.instante === 'number' ? l.instante : l.instante ? l.instante.entre[0] : Infinity);

export function elegirLineas(lineas, cuantas = 2) {
  return [...lineas]
    .sort((p, q) => peso(p.natal) - peso(q.natal) || LENTITUD[p.transita] - LENTITUD[q.transita]
      || desdeCuando(p) - desdeCuando(q))
    .slice(0, cuantas)
    .sort((p, q) => desdeCuando(p) - desdeCuando(q));
}

export const SUJETO = { Sun: 'el Sol', Moon: 'la Luna', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno', Pluto: 'Plutón', Chiron: 'Quirón' };
const CON_ARTICULO = { conjunción: 'una conjunción', sextil: 'un sextil', cuadratura: 'una cuadratura', trígono: 'un trígono', oposición: 'una oposición' };
const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
/* «entre las 15:04 y las 17:09 del viernes», no «entre las 15:04 del viernes
   y las 17:09 del viernes». */
function entreHoras(a, b) {
  const dia = (h) => (h.includes(' del ') ? h.slice(h.indexOf(' del ')) : '');
  if (dia(a) && dia(a) === dia(b)) return `entre las ${a.slice(0, -dia(a).length)} y las ${b}`;
  return `entre las ${a} y las ${b}`;
}

/* `hora` convierte un instante en «14:48» (o «14:22 del domingo» si el día
   lunar ya ha pasado de fecha); la pone quien llama, con la zona de la
   pantalla. `esHoy` decide «Hoy» o nada: un día pasado no es hoy. Si las dos
   horas de una franja segura dan el mismo minuto, se dice una sola. */
export function fraseDeLinea(l, hora, esHoy = true) {
  const quien = SUJETO[l.transita], que = CON_ARTICULO[l.aspecto] + (l.fase ? ` ${l.fase}` : ''), aQuien = `tu ${NOMBRES_NATALES[l.natal]}`;
  if (l.seguro === false) {
    return `${esHoy ? 'Puede que hoy' : 'Puede que ese día'} ${quien} forme ${que} con ${aQuien}: depende de tu hora de nacimiento, que no es exacta.`;
  }
  /* Seguro sin hora: un extremo del arco se toca sin cruzarse (carta.js
     §11). Pasa poquísimo; se dice el hecho sin inventar la hora. */
  if (!l.instante) return `${esHoy ? 'Hoy' : 'Ese día'} ${quien} forma ${que} con ${aQuien}.`;
  const cuando = typeof l.instante === 'number'
    ? `a las ${hora(l.instante)}`
    : hora(l.instante.entre[0]) === hora(l.instante.entre[1])
      ? `a las ${hora(l.instante.entre[0])}`
      : entreHoras(hora(l.instante.entre[0]), hora(l.instante.entre[1]));
  return esHoy
    ? `Hoy, ${cuando}, ${quien} forma ${que} con ${aQuien}.`
    : `${mayuscula(cuando)}, ${quien} forma ${que} con ${aQuien}.`;
}

if (typeof window !== 'undefined') {
  window.tuCielo = tuCielo;
  window.transitosDelDia = transitosDelDia;
  window.elegirLineas = elegirLineas;
  window.fraseDeLinea = fraseDeLinea;
}
