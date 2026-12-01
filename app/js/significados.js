/* =====================================================================
   Umbral — lo que significa el valor de hoy  ·  app/js/significados.js

   Ana, 19 de noviembre de 2026: «sobre esta tradición hay que poner cosas
   específicas de lo que se diga justo arriba, por ejemplo lo del sol en
   escorpio», y en las nakshatras, «que me expliques lo que significa
   purva, uttara, bhadrapada, pada». Decisión 0040.

   fuentes.js cuenta qué es cada tradición: lo mismo todos los días. Este
   módulo cuenta qué significa el valor que sale HOY (el signo, la
   mansión), y lo dice con la fuente de cada texto. No calcula nada.

   Reglas, las del proyecto:
   · 0.1: nada inventado. Cada texto resume una página concreta de una
     obra concreta, con nuestras palabras y sin copiar frases.
   · 0.2: se cuenta como una lectura («se lee como…»), nunca como lo que
     le pasa a quien lee.
   · Decisión C del 16 de noviembre: en el texto, solo la información; el
     autor y la obra van en el desplegable «Fuente».
   · Un valor sin texto no enseña nada: no se rellena.
   ===================================================================== */

import { FUENTES } from './fuentes.js';

/* ---------------------------------------------------------------------
   ZODIACO TROPICAL — Rudhyar, The Pulse of Life (1943)
   Cada signo es una fase del ciclo del año: la «fuerza del Día» (la que
   individualiza) crece de Capricornio a Cáncer y la «fuerza de la Noche»
   (la que reúne) de Cáncer a Capricornio. Es astrología psicológica, la
   que eligió Ana el 16 de noviembre, y es TROPICAL: se apoya en las
   estaciones, así que no vale para el zodiaco sidéreo.
   --------------------------------------------------------------------- */
const RUDHYAR_PULSE = {
  estado: 'debil',
  ficha: {
    autor: 'Rudhyar, Dane (1895-1985)',
    titulo: 'The Pulse of Life: New Dynamics in Astrology',
    publicacion:
      'David McKay, Filadelfia, 1943; reed. Servire, Países Bajos, 1963, y Shambhala, ' +
      'Berkeley, 1970; con el título Astrological Signs: The Pulse of Life, Shambhala, ' +
      'Boulder, 1978. Texto en línea en el Rudhyar Archival Project (khaldea.com), ' +
      'con permiso de los herederos',
    capitulo: 'Parte segunda, «Twelve Phases of Human Experience»: la página 1 de 3 de cada signo',
    verificado_en:
      '19 de noviembre de 2026 · la edición, en la bibliografía del Rudhyar Archival ' +
      'Project y en una ficha de librería anticuaria (1.ª ed., David McKay, 1943). ' +
      'El contenido, leído en khaldea.com a través de un resumen automático de cada ' +
      'página, no palabra por palabra'
  },
  nota:
    'Débil porque el contenido se ha leído por un resumen de cada página, y solo la ' +
    'primera de las tres de cada signo. Rudhyar escribe desde el hemisferio norte: ' +
    'las estaciones de las que habla son las de allí.'
};

const SIGNOS_RUDHYAR = {
  Aries:
    'Aries es el brote que rompe la tierra al empezar la primavera: la ' +
    'fuerza del Día acaba de igualar a la de la Noche y empieza a superarla. Se lee como ' +
    'la adolescencia de la personalidad, que sale del amparo de la familia hacia un mundo ' +
    'que siente hostil. Frente a la imagen del guerrero seguro de sí, aparece alguien sensible ' +
    'e inseguro, que se afirma para comprobar que tiene un yo.',
  Tauro:
    'Pasado el equinoccio, la fuerza del Día, que ya ha vencido a la de la Noche, se vuelve ' +
    'estable y busca asentarse en lo tangible. Se lee como la fase que da forma y ' +
    'función al impulso de Aries: la acción se repite, se organiza y echa raíces. Más que ' +
    'terquedad o apego, es la fecundidad de poner la energía al servicio de un propósito.',
  'Géminis':
    'Última fase de la primavera: la fuerza del Día se extiende hacia las relaciones y la de ' +
    'la Noche está en su punto más bajo. Se lee como la etapa en que la persona amplía ' +
    'su experiencia y construye su personalidad con vivencias concretas; el lenguaje es aquí el ' +
    'del poeta, pegado a imágenes, no el del filósofo. La independencia de esta fase es ' +
    'sobre todo una reacción contra lazos que todavía la sostienen.',
  'Cáncer':
    'Llega con el solsticio de verano: el Día alcanza su máximo y empieza a menguar, y la ' +
    'fuerza de la Noche gana terreno. Se lee como el principio que concentra las ' +
    'energías para dar una forma nítida y duradera a lo logrado, al revés que la expansión de ' +
    'Géminis. Es el cimiento, el hogar, del que crecerá la fuerza de la Noche.',
  Leo:
    'Segunda fase del camino que empieza en Cáncer, con la fuerza de la Noche, la que reúne a ' +
    'las personas, creciendo hacia el solsticio de invierno. Se lee como el paso de la ' +
    'pareja a los hijos: una unión nueva entre generaciones, responsabilidades que miran al ' +
    'futuro, y el tiempo que empieza a pesar. Antes que brillo personal, Leo es aquí ' +
    'responsabilidad hacia los que vienen.',
  Virgo:
    'Sigue a Leo, camino del equinoccio de otoño. Se abre con una pregunta: cómo ' +
    'trabajar y tomar parte en la sociedad sin agotarse; y responde con la técnica y con la ' +
    'reorientación de la vida emocional. La «pureza» y la «virgen» no son aquí castidad ni ' +
    'moral, sino energía sin gastar, libre de miedos y de restos que la malgasten. El análisis ' +
    'sirve a esa depuración, en una fase de crisis y de aprendizaje.',
  Libra:
    'Con el equinoccio de otoño cambia el rumbo: Aries iba hacia el máximo de la fuerza del ' +
    'Día y Libra va hacia una fuerza de la Noche cada vez mayor. Empieza aquí el ' +
    'crecimiento de la sociedad, como en primavera empezaba el de la personalidad, y por ' +
    'primera vez se siente de verdad el valor de lo social: la afirmación de Leo y la ' +
    'autocrítica de Virgo se resuelven en entrega a algo mayor.',
  Escorpio:
    'Signo tardío del otoño, cuando la fuerza de la Noche se intensifica. Se lee como ' +
    'el impulso de unirse a otros para formar un todo mayor, como los ríos que van al mar, y ' +
    'como el motor de la vida social; la sexualidad que se le asocia es la que construye ' +
    'civilización, distinta de la procreadora de Tauro, su opuesto. Su mala fama, la muerte y ' +
    'el pecado, vendría de que se miró el frío y la caída de las hojas en vez de su ' +
    'sentido, que es la regeneración.',
  Sagitario:
    'La fuerza de la Noche llega a su punto más alto y la del Día al más bajo: lo colectivo ' +
    'domina sobre lo individual. Se lee como la época de las grandes búsquedas hacia ' +
    'lo general, la religión, la filosofía, las leyes, con una mente que construye a escala de ' +
    'la sociedad. Matiza la imagen de aventura libre: es sobre todo una fuerza colectiva, con ' +
    'riesgo de fanatismo.',
  Capricornio:
    'Llega con el solsticio de invierno: los días han menguado todo lo que pueden y la fuerza ' +
    'del Día empieza a crecer, aunque la de la Noche, la del Estado y las instituciones, está ' +
    'en su cima. Se lee como la tensión entre el poder establecido en su apogeo y el ' +
    'nacimiento, todavía frágil, de lo que hace a cada persona ella misma. Más que ambición o ' +
    'materialismo, Capricornio es aquí un umbral de renacimiento.',
  Acuario:
    'El último de los signos fijos, los que liberan la energía acumulada; sigue a Capricornio. ' +
    'Se asocia con la civilización que se reforma a través de inventores, visionarios ' +
    'y revolucionarios, y con la persona que intenta soltarse del Estado y de la tradición. ' +
    'Advierte que esa energía puede transformar o destruir, y desbordarse si no encuentra cauce.',
  Piscis:
    'Último tramo del año solar, antes del equinoccio de primavera: la fuerza del Día crece y ' +
    'se prepara para superar a la de la Noche. Se lee como un tiempo de disolución y ' +
    'de limpieza, en el que hay que soltar seguridades e ideas heredadas, como la oruga en la ' +
    'crisálida. No es solo un signo soñador o compasivo: la única seguridad posible ' +
    'es aceptar que no la hay.'
};

/* ---------------------------------------------------------------------
   NAKSHATRA — los nombres, en las notas de Whitney al cap. VIII de la
   traducción de Burgess. La misma obra que ya sostiene la ficha de las
   nakshatras: aquí solo cambia dónde, dentro de ella.
   --------------------------------------------------------------------- */
const BURGESS_NOMBRES = {
  estado: 'fuerte',
  usa_ficha_de: 'nakshatra',
  capitulo:
    'notas de Whitney al cap. VIII, una por asterismo, pp. 327-343 (páginas leídas en el ' +
    'OCR, que escribe 827-843: por confirmar en el escaneo, como las del resto del capítulo) · ' +
    'cap. VIII, v. 5 (los cuartos, pada)',
  verificado_en: '19 de noviembre de 2026, contra el texto de JSTOR (Early Journal Content), por un resumen de esas páginas',
  nota:
    'Las traducciones son las que da Whitney en sus notas. Donde él dice que el sentido es dudoso o que no ' +
    'se sabe, aquí se dice lo mismo.'
};

const PURVA_UTTARA =
  'Pūrva y uttara significan «anterior» y «posterior»: de cada pareja de mansiones con el ' +
  'mismo nombre, la que pasa antes y la que pasa después por el meridiano.';
const PADA =
  'Pada: cada uno de los cuatro cuartos de una mansión. La misma palabra significa «pie», ' +
  'el que hay dentro de Bhādrapadā.';

const NAKSHATRAS_WHITNEY = {
  Ashwini: 'De los Aśvin, los dos jinetes: gemelos mitológicos que se comparan con Cástor y Pólux.',
  Bharani: 'De la raíz bhar, «llevar»; las listas del Taittirīya traen «la que se lleva».',
  Krittika: 'Sentido dudoso: quizá de la raíz kart, «cortar», que las notas relacionan con la figura de la navaja.',
  Rohini: '«La rojiza», por el color de su estrella principal.',
  Mrigashira: '«Cabeza de antílope», como su figura. No se sabe por qué se llama así.',
  Ardra: '«La húmeda». Las notas sospechan un origen en el tiempo atmosférico, sin poder seguirlo.',
  Punarvasu: 'De punar, «otra vez», y vasu, «bueno, brillante». No se ve por qué se llama así.',
  Pushya: 'De la raíz puṣ, «nutrir, prosperar». Otros nombres: tiṣya, «auspiciosa», y sidhya, «próspera».',
  Ashlesha: '«La que abraza, la que se enrosca».',
  Magha: '«La poderosa».',
  'Purva Phalguni':
    'Phalgunī es también el nombre de una higuera, pero las notas dicen que no se sabe de dónde ' +
    'viene ni qué significa aplicado a estas estrellas.',
  'Uttara Phalguni':
    'Phalgunī es también el nombre de una higuera, pero las notas dicen que no se sabe de dónde ' +
    'viene ni qué significa aplicado a estas estrellas.',
  Hasta: '«Mano».',
  Chitra: '«Brillante».',
  Swati:
    'Se dice que significa «espada». El Taittirīya-Brāhmaṇa la llama niṣṭyā, «la desterrada», ' +
    'quizá por estar tan al norte.',
  Vishakha: '«La de las ramas abiertas».',
  Anuradha: '«Éxito».',
  Jyeshtha: '«La más vieja».',
  Mula: '«Raíz».',
  'Purva Ashadha': 'Āṣāḍhā: «la invicta».',
  'Uttara Ashadha': 'Āṣāḍhā: «la invicta».',
  Shravana: 'De la raíz śru, «oír»: «el oído, la escucha».',
  Shravishtha: 'Superlativo de la misma raíz que Śravaṇa: probablemente «la más famosa». Otro nombre, dhaniṣṭhā, «la más rica».',
  Shatabhisha: '«La de los cien médicos».',
  'Purva Bhadrapada':
    'De bhadra, «hermoso, dichoso», y pada, «pie»: «la de los pies hermosos». Otro nombre es ' +
    'proṣṭhapadā, donde proṣṭha quizá sea «carpa» o «buey».',
  'Uttara Bhadrapada':
    'De bhadra, «hermoso, dichoso», y pada, «pie»: «la de los pies hermosos». Otro nombre es ' +
    'proṣṭhapadā, donde proṣṭha quizá sea «carpa» o «buey».',
  Revati: '«La rica, la abundante».'
};

export const SIGNIFICADOS = {
  zodiaco_tropical: { ...RUDHYAR_PULSE, por_valor: SIGNOS_RUDHYAR },
  nakshatra: { ...BURGESS_NOMBRES, por_valor: NAKSHATRAS_WHITNEY }
};

/* Lo que significa lo de hoy: los valores distintos que salen en la cifra,
   en su orden, con su texto; y la fuente. null si no hay nada que decir. */
export function significadosDelDia(clave, valores) {
  const s = SIGNIFICADOS[clave];
  if (!s) return null;
  const distintos = [...new Set(valores)].filter((v) => s.por_valor[v]);
  if (!distintos.length) return null;
  const parrafos = distintos.map((v) => ({ titulo: v, texto: s.por_valor[v] }));
  if (clave === 'nakshatra') {
    if (distintos.some((v) => /^(Purva|Uttara) /.test(v))) parrafos.push({ titulo: null, texto: PURVA_UTTARA });
    parrafos.push({ titulo: null, texto: PADA });
  }
  const base = s.usa_ficha_de ? FUENTES[s.usa_ficha_de].ficha : s.ficha;
  const ficha = s.usa_ficha_de
    ? { autor: base.autor, titulo: base.titulo, publicacion: base.publicacion, capitulo: s.capitulo, verificado_en: s.verificado_en }
    : base;
  return { parrafos, fuente: { estado: s.estado, nota: s.nota, ficha } };
}

/* =====================================================================
   LOS TRÁNSITOS DEL DÍA — decisión 0043 (Ana, 1 de diciembre de 2026)
   · «Quiero que la información que dé sea concreta sobre los tránsitos
     que toquen en ese momento»: si es creciente, solo lo creciente.
   · «Quiero saber lo que significan»: se dice lo que la tradición cuenta,
     como lectura de la tradición («la tradición lo lee como…»).
   · Solo carácter y ánimo: nada de salud, sucesos ni muertes.
   · Lo que las fuentes leen en la carta NATAL va a «Tu cielo», no aquí.
   · Pareja sin texto propio en una fuente leída: no se enseña nada de
     ella, tampoco el aspecto suelto. Se completará con Hand.
   Las parejas con texto propio son, hoy, dos familias:
     1. la Luna con tu Sol (Ptolomeo, Tetrabiblos I.8: las cuatro partes
        del mes lunar), en los cinco aspectos;
     2. los tránsitos que Sepharial (1920) describe uno por uno: los
        planetas lentos al pasar por tu Venus o tu Mercurio (conjunción).
   Cuando una línea tiene texto propio, se le añade el del aspecto y, si
   lo tiene, el de creciente o menguante.
   ===================================================================== */
const FICHA_PTOLOMEO = {
  autor: 'Ptolomeo, Claudio (s. II)',
  titulo: 'Tetrabiblos, or Quadripartite',
  publicacion:
    'Trad. J. M. Ashmand desde la paráfrasis griega de Proclo; Londres, Davis y ' +
    'Dickson, 1822; nueva ed. W. Foulsham, 1900. Dominio público',
  capitulo: 'Libro I, cap. VIII («The Influence of Position with Regard to the Sun») y cap. XVI («Mutual Configurations of the Signs»)',
  verificado_en:
    '1 de diciembre de 2026 · Project Gutenberg, libro electrónico n.º 70850 (la ed. ' +
    'de 1900), leído con la herramienta web, no en imagen de página'
};
const FICHA_RUDHYAR_AOT = {
  autor: 'Rudhyar, Dane (1895-1985)',
  titulo: 'The Astrology of Transformation: A Multilevel Approach',
  publicacion:
    'Theosophical Publishing House, Wheaton, 1980. Texto en línea en el Rudhyar ' +
    'Archival Project (khaldea.com), con permiso de los herederos',
  capitulo: 'Cap. 7, «Planetary Interactions: Aspects and Gestalt»',
  verificado_en:
    '1 de diciembre de 2026 · khaldea.com, leído a través de un resumen automático de ' +
    'la página, no palabra por palabra'
};
const FICHA_SEPHARIAL = {
  autor: 'Sepharial (Walter Gorn Old, 1864-1929)',
  titulo: 'Astrology: How to Make and Read Your Own Horoscope',
  publicacion: 'Edición revisada y ampliada. Chicago: Advanced Thought Pub. Co., 1920. Dominio público',
  capitulo: 'Sección IV, cap. II («The Effects of Transits»)',
  verificado_en:
    '1 de diciembre de 2026 · Project Gutenberg, libro electrónico n.º 46963, leído con ' +
    'la herramienta web, no en imagen de página'
};

const FUENTE_ASPECTOS = {
  estado: 'debil',
  ficha: FICHA_PTOLOMEO,
  nota:
    'El aspecto: lo armónico y lo discordante, en Ptolomeo (I.16), y lo mismo en al-Biruni ' +
    '(§374-375), Lilly (1647) y Sepharial (1914, 1920). La lectura moderna, en Rudhyar ' +
    '(The Astrology of Transformation, cap. 7, y Astrological Timing, cap. 3). Débil: ' +
    'leído a través de la herramienta web, no en imagen de página.'
};
const FUENTE_FASE = {
  estado: 'debil',
  ficha: FICHA_RUDHYAR_AOT,
  nota: 'Creciente y menguante: Rudhyar ve cada aspecto como una fase del ciclo entre dos conjunciones, con polaridad distinta antes y después de la oposición. Obra con derechos: solo la idea, con palabras propias.'
};
const FUENTE_LUNA_SOL = {
  estado: 'debil',
  ficha: FICHA_PTOLOMEO,
  nota: 'La Luna y tu Sol: Ptolomeo (I.8) habla de la fase de la Luna respecto al Sol del cielo. Medirla desde tu Sol natal es una comparación de esta app, y se dice en el texto.'
};
const FUENTE_SEPHARIAL = {
  estado: 'debil',
  ficha: FICHA_SEPHARIAL,
  nota: 'Sepharial describe el paso de un planeta por el lugar natal (conjunción). De cada uno se cuenta solo lo que toca al carácter y al ánimo.'
};

const TEXTO_ASPECTO = {
  conjunción:
    'Los dos están en el mismo lugar del zodiaco. La tradición antigua la tiene por el ' +
    'aspecto más fuerte, y buena o mala según quién se junte. La lectura moderna la toma ' +
    'como el comienzo de un ciclo entre los dos.',
  sextil:
    'Están a 60°, la sexta parte del círculo. La tradición lo lee como un vínculo amable, ' +
    'como el trígono pero más suave.',
  cuadratura:
    'Están a 90°, un cuarto del círculo. La tradición antigua la lee como desacuerdo entre ' +
    'los dos. La lectura moderna no la considera mala: la ve como una tensión que empuja a ' +
    'moverse.',
  trígono:
    'Están a 120°, un tercio del círculo. La tradición antigua lo tiene por el aspecto más ' +
    'favorable. La lectura moderna avisa de que lo fácil también puede ser quietud.',
  oposición:
    'Están uno enfrente del otro, a 180°. La tradición antigua la lee como enemistad o ' +
    'desunión. La lectura moderna, como el punto culminante del ciclo: lo que empezó en la ' +
    'conjunción se ve entero, y pide mirar con distancia cómo se relacionan los dos.'
};

const QUIEN = { Sun: 'el Sol', Moon: 'la Luna', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno', Pluto: 'Plutón', Chiron: 'Quirón' };
const PUNTO = { Sun: 'Sol', Moon: 'Luna', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno', Pluto: 'Plutón', Chiron: 'Quirón', ASC: 'Ascendente', MC: 'Medio Cielo' };
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

function textoDeFase(l) {
  const quien = mayus(QUIEN[l.transita]), punto = PUNTO[l.natal];
  if (l.fase === 'creciente') {
    return `${quien} va ${l.angulo}° por delante de tu ${punto}, camino de ponerse enfrente. ` +
      'La lectura moderna asocia lo creciente a la acción y a lo personal.';
  }
  return `${quien} ya ha pasado por enfrente de tu ${punto} y le quedan ${l.angulo}° para ` +
    'volver a juntarse con él. La lectura moderna asocia lo menguante a lo que se piensa y se ' +
    'comparte con los demás.';
}

/* La Luna con tu Sol: dónde cae en el mes lunar de Ptolomeo (I.8). En el
   cielo: de la nueva al cuarto creciente, humedad; del cuarto a la llena,
   calor; de la llena al cuarto menguante, sequedad; del cuarto menguante a
   la nueva, frío. La clave es el aspecto y la fase. */
const LUNA_SOL = {
  'conjunción': ['la luna nueva', 'el paso de la parte fría del mes lunar a la húmeda'],
  'sextil creciente': ['la luna creciente, entre la nueva y el cuarto creciente', 'la parte húmeda del mes lunar'],
  'cuadratura creciente': ['el cuarto creciente', 'el paso de la parte húmeda del mes lunar a la cálida'],
  'trígono creciente': ['la luna gibosa, entre el cuarto creciente y la llena', 'la parte cálida del mes lunar'],
  'oposición': ['la luna llena', 'el paso de la parte cálida del mes lunar a la seca'],
  'trígono menguante': ['la luna menguante, entre la llena y el cuarto menguante', 'la parte seca del mes lunar'],
  'cuadratura menguante': ['el cuarto menguante', 'el paso de la parte seca del mes lunar a la fría'],
  'sextil menguante': ['la luna menguante, entre el cuarto menguante y la nueva', 'la parte fría del mes lunar']
};

/* Sepharial, IV.II: solo el paso por el lugar natal, y solo carácter y
   ánimo. Lo que cuenta de sucesos (la pérdida, la traición de otros) no
   se pone. */
const SEPHARIAL_PASOS = {
  'Uranus Venus': 'un enamoramiento, una atracción romántica',
  'Mars Venus': 'un amor apasionado',
  'Saturn Venus': 'una decepción en lo afectivo',
  'Neptune Venus': 'enredos y complicaciones, y el riesgo de dejarse llevar',
  'Saturn Mercury': 'melancolía y errores de juicio',
  'Mars Mercury': 'excitación mental, impulsividad, enfado sin motivo y riñas',
  'Uranus Mercury': 'una mente terca, errática y centrada en sí misma',
  'Neptune Mercury': 'la sensación de estar vigilado y la tendencia al secreto'
};

function parrafosPropios(l) {
  const propios = [];
  const fuentes = [];
  if (l.transita === 'Moon' && l.natal === 'Sun') {
    const [figura, parte] = LUNA_SOL[l.fase ? `${l.aspecto} ${l.fase}` : l.aspecto];
    propios.push({
      titulo: 'La Luna y tu Sol',
      texto: `Es la misma figura que ${figura}, pero medida desde tu Sol, no desde el Sol de hoy. ` +
        `En el cielo, la tradición antigua ve en esa figura ${parte}.`
    });
    fuentes.push(FUENTE_LUNA_SOL);
  }
  const sep = l.aspecto === 'conjunción' && SEPHARIAL_PASOS[`${l.transita} ${l.natal}`];
  if (sep) {
    propios.push({ titulo: 'Este tránsito', texto: `Cuando ${QUIEN[l.transita]} pasa por tu ${PUNTO[l.natal]}, la tradición lo lee como ${sep}.` });
    fuentes.push(FUENTE_SEPHARIAL);
  }
  return { propios, fuentes };
}

/* Para las líneas que se enseñan ese día: un bloque por línea con texto
   propio, con el aspecto y la fase delante. Las fuentes, sin repetir. */
export function significadosDeTransitos(lineas) {
  const bloques = [];
  const usadas = new Set();
  lineas.forEach((l, indice) => {
    const { propios, fuentes } = parrafosPropios(l);
    if (!propios.length) return;
    const parrafos = [{ titulo: mayus(l.aspecto), texto: TEXTO_ASPECTO[l.aspecto] }];
    usadas.add(FUENTE_ASPECTOS);
    if (l.fase) {
      parrafos.push({ titulo: mayus(l.fase), texto: textoDeFase(l) });
      usadas.add(FUENTE_FASE);
    }
    parrafos.push(...propios);
    fuentes.forEach((f) => usadas.add(f));
    const titulo = `${mayus(QUIEN[l.transita])} en ${l.aspecto}${l.fase ? ` ${l.fase}` : ''} con tu ${PUNTO[l.natal]}`;
    bloques.push({ indice, titulo, parrafos });
  });
  if (!bloques.length) return null;
  return { bloques, fuentes: [...usadas] };
}

if (typeof window !== 'undefined') {
  window.significadosDeTransitos = significadosDeTransitos;
  window.significadosDelDia = significadosDelDia;
  window.SIGNIFICADOS = SIGNIFICADOS;
}
