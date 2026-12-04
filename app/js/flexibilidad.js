/* =================================================================
   Umbral — las cinco preguntas de flexibilidad (decisión 0046).

   Para qué: no proponer prácticas que llevan una articulación al final de
   su recorrido (`final_de_rango: true` en practicas.json) a quien se dobla
   más de la cuenta. Estirar más allá del rango normal puede dañar a una
   persona hipermóvil (Ehlers-Danlos Society, «Physical Therapy»), y la
   hipermovilidad es frecuente en TEA y TDAH: el 51 % de 109 adultos en
   Csecs et al. 2022, Front Psychiatry 12:786916.

   El instrumento: el cuestionario de cinco preguntas de Hakim y Grahame
   (Int J Clin Pract 2003, 57:163). Dos síes o más dan la mejor combinación
   de sensibilidad y especificidad frente a la escala de Beighton: 85 % y
   84-89 % en el original; 91 % y 75 % en Suecia (Glans et al. 2020, BMC
   Musculoskelet Disord 21:174). Las preguntas están escritas con nuestras
   palabras: hay una adaptación al español de Perú (UPC) que no se ha
   abierto.

   La app NO diagnostica. El resultado solo retira unas prácticas; nunca se
   enseña ni se nombra. Sin respuesta (null) no se retira nada (Ana, 4 de
   diciembre de 2026).

   Módulo puro: sin DOM y sin almacenamiento, para poder probarlo.
   ================================================================= */

export const PREGUNTAS_FLEXIBILIDAD = [
  '¿Puedes, o has podido alguna vez, apoyar las palmas en el suelo sin doblar las rodillas?',
  '¿Puedes, o has podido alguna vez, doblar el pulgar hasta tocar el antebrazo?',
  'De pequeña, ¿te contorsionabas para divertir a los demás, o podías hacer el spagat?',
  'De niña o de adolescente, ¿se te salió el hombro o la rótula más de una vez?',
  '¿Te consideras de articulaciones muy flexibles, de las que se doblan más de la cuenta?'
];

/* Dos síes o más (Hakim y Grahame 2003). */
export const UMBRAL_FLEXIBILIDAD = 2;

/* true si hay que retirar las prácticas de final de rango; false si no;
   null si no hay respuesta completa. Una respuesta a medias vale lo mismo
   que ninguna: no se adivina lo que falta. */
export function puntuarFlexibilidad(respuestas) {
  if (!Array.isArray(respuestas) || respuestas.length !== PREGUNTAS_FLEXIBILIDAD.length) return null;
  if (!respuestas.every((r) => r === true || r === false)) return null;
  return respuestas.filter((r) => r === true).length >= UMBRAL_FLEXIBILIDAD;
}

/* Lo que se guarda dentro del registro perfil_local. */
export function cuestionarioDelPerfil(perfil) {
  return perfil?.cuestionario_flexibilidad ?? null;
}

export function hipermovilidadDelPerfil(perfil) {
  return puntuarFlexibilidad(cuestionarioDelPerfil(perfil)?.respuestas);
}
