/* Umbral — "Una opción para ti"
 *
 * Une el filtro ya probado (js/seleccion.js) con la pantalla de registro.
 * Aquí no hay ni una regla de selección: todas viven en seleccion.js, que es lo
 * que cubren las 20 pruebas. Este fichero solo decide CUÁNDO preguntar y QUÉ
 * pintar.
 *
 * Decidido el 21 de agosto: no se ofrece nada hasta que hay necesidad elegida.
 * Sugerir antes es la app hablando por encima de ti, y la sección 1 va justo en
 * la dirección contraria.
 */

import { candidatas, elegir, textoDePauta, abreTemporizador } from './seleccion.js';
import { PREGUNTAS_FLEXIBILIDAD, puntuarFlexibilidad, cuestionarioDelPerfil } from './flexibilidad.js';

/* El estado del formulario vive en el <script> clásico de index.html.
   Ver la nota de instalación: allí se expone como window.estadoRegistro. */
const estado = window.estadoRegistro;

if (!estado) {
  console.error(
    '[registro-practica] falta window.estadoRegistro. ' +
    'Añade  window.estadoRegistro = seleccion;  al final del <script> clásico.'
  );
}

const NECESIDAD = document.getElementById('necesidad');
const ESCALAS = document.getElementById('escalas');
const CUERPO = document.getElementById('cuerpo');
const CAMPO_ACCION = document.getElementById('accion');

/* Lo que se guarda en checkins.accion_elegida. null = texto libre o nada. */
window.practicaElegida = null;

let catalogo = null;
let mostrada = null;      // la práctica en pantalla ahora mismo
/* La necesidad para la que se dijo "Hoy no". Guardar CUÁL, y no un simple
   booleano, es lo que hace que al cambiar de necesidad vuelva a ofrecer.
   Con un booleano, decir "Hoy no" una vez dejaba mudas todas las demás. */
let descartadaEn = null;

/* ---------- pintado ---------- */

const seccion = document.createElement('section');
seccion.id = 'bloque-practica';
seccion.className = 'bloque';
seccion.hidden = true;
seccion.setAttribute('aria-live', 'polite');
seccion.innerHTML = `
  <h2 class="bloque-titulo">Una opción para ti</h2>
  <p id="practica-texto"></p>
  <p id="practica-pauta" class="pastilla" hidden></p>
  <div class="fichas">
    <button type="button" class="ficha" data-accion="probar">Probar</button>
    <button type="button" class="ficha" data-accion="otra">Otra idea</button>
    <button type="button" class="ficha" data-accion="no">Hoy no</button>
  </div>
  <p class="bloque-nota" id="flex-aviso" hidden>
    <button type="button" class="enlace-flex" data-flex="abrir" aria-expanded="false"
            aria-controls="flex-cuestionario">Cinco preguntas de sí o no, para no proponerte estiramientos que no te convengan</button>
  </p>
  <div id="flex-cuestionario" hidden>
    <p class="bloque-nota">Si no las contestas, no cambia nada.</p>
    <div id="flex-preguntas"></div>
    <div class="fichas">
      <button type="button" class="ficha" data-flex="guardar" disabled>Guardar respuestas</button>
      <button type="button" class="ficha" data-flex="cerrar">Ahora no</button>
    </div>
    <p class="bloque-nota" id="flex-estado" role="status" aria-live="polite"></p>
  </div>
`;
/* Va justo detrás de "¿Qué necesito ahora?": el orden de la sección 2 es
   yo → necesidad → acción, y la sugerencia es parte de "acción". */
NECESIDAD.closest('section').after(seccion);

const TEXTO = seccion.querySelector('#practica-texto');
const PAUTA = seccion.querySelector('#practica-pauta');

function pintar(p) {
  mostrada = p;

  /* null significa «no muestres la sección», no «muestra un mensaje».
     Regla 0.1: si no hay nada que ofrecer, no se ofrece nada. */
  if (!p) {
    seccion.hidden = true;
    if (typeof pintarAvisoFlex === 'function') pintarAvisoFlex();
    return;
  }

  TEXTO.textContent = p.texto;

  const pauta = textoDePauta(p.pauta);
  PAUTA.textContent = pauta ?? '';
  PAUTA.hidden = pauta === null;

  /* `evidencia` y `fuente` NO se pintan (sección 10): convertirían una
     sugerencia en receta. Quedan en el DOM solo para poder auditarlas. */
  seccion.dataset.practica = p.id;
  seccion.dataset.origen = p.origen;

  seccion.hidden = false;
  if (typeof pintarAvisoFlex === 'function') pintarAvisoFlex();
}

/* ---------- decisión de qué mostrar ---------- */

function contexto() {
  return {
    necesidad: estado?.necesidad ?? null,
    energia: estado?.energia ?? null,
    activacion: estado?.activacion ?? null,
    senal_corporal: estado?.senal_corporal ?? [],
    hora: new Date().getHours(),
    /* Decisión 0046: true, false o null. Solo true retira algo. */
    hipermovilidad
  };
}

function revisar() {
  if (!catalogo || !estado) return;

  if (estado.necesidad === null) {
    descartadaEn = null;
    window.practicaElegida = null;
    pintar(null);
    return;
  }

  /* "Hoy no" solo silencia la necesidad para la que se dijo. */
  if (estado.necesidad !== descartadaEn) descartadaEn = null;
  if (descartadaEn) return;

  const lista = candidatas(catalogo, contexto());

  /* Si la que está en pantalla sigue siendo válida, se queda.
     Sin esto, subir un punto de tono cambiaría la sugerencia debajo de la mano
     y la pantalla se sentiría rota. */
  if (mostrada && lista.some((p) => p.id === mostrada.id)) return;

  pintar(elegir(catalogo, contexto()));
}

function otra() {
  const lista = candidatas(catalogo, contexto());
  const otras = lista.filter((p) => p.id !== mostrada?.id);
  /* Con una sola candidata, "Otra idea" no puede cumplir lo que promete.
     Se deja la misma en vez de fingir variedad. */
  pintar(otras.length ? elegir({ practicas: otras }, contexto()) : mostrada);
}

/* ---------- interacción ---------- */

seccion.addEventListener('click', (e) => {
  const b = e.target.closest('[data-accion]');
  if (!b) return;

  if (b.dataset.accion === 'otra') {
    window.practicaElegida = null;
    otra();
    return;
  }

  if (b.dataset.accion === 'no') {
    descartadaEn = estado.necesidad;
    window.practicaElegida = null;
    pintar(null);
    return;
  }

  /* Probar */
  window.practicaElegida = mostrada?.id ?? null;
  if (CAMPO_ACCION && !CAMPO_ACCION.value.trim()) CAMPO_ACCION.value = mostrada.texto;
  CAMPO_ACCION?.dispatchEvent(new Event('input', { bubbles: true }));

  /* El Compás ya existe: js/compas.js expone window.abrirTemporizador(pauta).
     La comprobación se queda igualmente, para que este fichero siga
     funcionando si algún día el módulo no carga. */
  if (abreTemporizador(mostrada) && typeof window.abrirTemporizador === 'function') {
    window.abrirTemporizador(mostrada.pauta);
  }
});

/* Si escribes tu propia acción, deja de ser la práctica sugerida. isTrusted
   distingue tus pulsaciones del evento que lanza el botón "Probar". */
CAMPO_ACCION?.addEventListener('input', (e) => {
  if (e.isTrusted) window.practicaElegida = null;
});

/* Lo llama limpiar() de index.html después de guardar.
 *
 * Hacía falta porque el estado de este módulo sobrevivía al registro: tras
 * guardar, `practicaElegida`, `mostrada` y `descartadaEn` seguían vivos. El
 * manejador de arriba no bastaba: limpiar() vacía el campo por asignación y
 * una asignación no dispara 'input'. Y `revisar()` tampoco lo arreglaba,
 * porque si la práctica en pantalla seguía siendo candidata para la nueva
 * necesidad salía por la rama de "la que hay sigue valiendo".
 *
 * `descartadaEn` también se borra a propósito: "Hoy no" es una respuesta a
 * un momento, no una preferencia que deba cruzar de un registro al siguiente. */
window.reiniciarPractica = () => {
  window.practicaElegida = null;
  descartadaEn = null;
  pintar(null);
};

/* Los tres cambian el techo de coste o la necesidad, así que los tres revisan.
   Van en burbuja: cuando llegan aquí, los manejadores del formulario ya han
   actualizado el estado. */
for (const sitio of [NECESIDAD, ESCALAS, CUERPO]) {
  sitio?.addEventListener('click', revisar);
}

/* ---------- las cinco preguntas de flexibilidad (decisión 0046) ----------
 *
 * Ana, 4 de diciembre: la pregunta va dentro de «Una opción para ti», como un
 * enlace discreto, y solo mientras no se haya contestado. Se guarda en
 * perfil_local (campo cuestionario_flexibilidad), que index.html expone como
 * window.leerPerfilLocal / window.guardarPerfilLocal cuando la base de datos
 * está abierta. El resultado nunca se enseña: solo retira prácticas.
 */

let hipermovilidad = null;      // true · false · null (sin respuesta)
let contestado = false;
const respuestasFlex = PREGUNTAS_FLEXIBILIDAD.map(() => null);

const AVISO_FLEX = seccion.querySelector('#flex-aviso');
const BOTON_FLEX = seccion.querySelector('[data-flex="abrir"]');
const FORM_FLEX = seccion.querySelector('#flex-cuestionario');
const PREGUNTAS_FLEX = seccion.querySelector('#flex-preguntas');
const GUARDAR_FLEX = seccion.querySelector('[data-flex="guardar"]');
const ESTADO_FLEX = seccion.querySelector('#flex-estado');

PREGUNTAS_FLEXIBILIDAD.forEach((texto, i) => {
  const bloque = document.createElement('div');
  bloque.className = 'flex-pregunta';
  const id = `flex-p${i}`;
  bloque.innerHTML = `
    <p id="${id}">${texto}</p>
    <div class="fichas" role="radiogroup" aria-labelledby="${id}">
      <button type="button" class="ficha" role="radio" aria-checked="false" data-flex="si" data-i="${i}">Sí</button>
      <button type="button" class="ficha" role="radio" aria-checked="false" data-flex="no" data-i="${i}">No</button>
    </div>`;
  PREGUNTAS_FLEX.appendChild(bloque);
});

function pintarAvisoFlex() {
  /* El enlace solo existe mientras no se ha contestado, y solo cuando hay
     una práctica en pantalla: no tiene sentido sin algo que afinar. */
  AVISO_FLEX.hidden = contestado || !mostrada;
  if (AVISO_FLEX.hidden) {
    FORM_FLEX.hidden = true;
    BOTON_FLEX.setAttribute('aria-expanded', 'false');
  }
}

seccion.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-flex]');
  if (!b) return;
  const que = b.dataset.flex;

  if (que === 'abrir') {
    const abrir = FORM_FLEX.hidden;
    FORM_FLEX.hidden = !abrir;
    BOTON_FLEX.setAttribute('aria-expanded', String(abrir));
    return;
  }
  if (que === 'cerrar') {
    FORM_FLEX.hidden = true;
    BOTON_FLEX.setAttribute('aria-expanded', 'false');
    return;
  }
  if (que === 'si' || que === 'no') {
    const i = Number(b.dataset.i);
    respuestasFlex[i] = que === 'si';
    for (const hermano of b.parentElement.querySelectorAll('[data-flex]')) {
      hermano.setAttribute('aria-checked', String(hermano === b));
    }
    GUARDAR_FLEX.disabled = respuestasFlex.some((r) => r === null);
    return;
  }
  if (que === 'guardar') {
    if (typeof window.leerPerfilLocal !== 'function' || typeof window.guardarPerfilLocal !== 'function') {
      ESTADO_FLEX.textContent = 'No se ha podido guardar: el almacenamiento no está disponible.';
      return;
    }
    try {
      const perfil = await window.leerPerfilLocal();
      await window.guardarPerfilLocal({
        ...(perfil ?? {}),
        cuestionario_flexibilidad: {
          respuestas: respuestasFlex.slice(),
          contestado_en: new Date().toISOString()
        }
      });
    } catch (err) {
      ESTADO_FLEX.textContent = 'No se ha podido guardar. Vuelve a intentarlo.';
      return;
    }
    hipermovilidad = puntuarFlexibilidad(respuestasFlex);
    contestado = true;
    pintarAvisoFlex();
    revisar();
  }
});

async function leerFlexibilidad() {
  if (typeof window.leerPerfilLocal !== 'function') return;
  try {
    const cuestionario = cuestionarioDelPerfil(await window.leerPerfilLocal());
    hipermovilidad = puntuarFlexibilidad(cuestionario?.respuestas);
    contestado = hipermovilidad !== null;
  } catch (err) {
    console.error('[registro-practica] perfil', err);
  }
  pintarAvisoFlex();
  revisar();
}

/* index.html avisa cuando la base de datos está abierta. Si ya lo estaba
   cuando este módulo llegó, se lee directamente. */
if (window.umbralDbLista) leerFlexibilidad();
else window.addEventListener('umbral:db-lista', leerFlexibilidad, { once: true });

/* ---------- arranque ---------- */

fetch('./contenido/practicas.json')
  .then((r) => {
    if (!r.ok) throw new Error(`practicas.json: ${r.status}`);
    return r.json();
  })
  .then((d) => {
    catalogo = d;
    revisar();
  })
  .catch((err) => {
    /* Sin catálogo no se ofrece nada, y no se dice nada. El registro sigue
       funcionando entero: es la parte que no depende de esto. */
    console.error('[registro-practica]', err);
  });
