# 0046 · Las cinco preguntas de flexibilidad

**Fecha:** 4 de diciembre de 2026 · **Estado:** cerrada
**Origen:**
- `claude/investigacion-fascia.md` §3: en 109 adultos con TEA, TDAH o Tourette,
  el 51 % tenía hipermovilidad articular generalizada (Csecs et al. 2022,
  *Front Psychiatry* 12:786916). Estirar más allá del rango normal puede
  dañar a una persona hipermóvil (Ehlers-Danlos Society, «Physical Therapy»).
- Ana, 3 de diciembre: «mejor preguntar en el perfil».
- Ana, 4 de diciembre:
  - las cinco preguntas, y sin respuesta no se retira nada;
  - se marcan las seis prácticas;
  - la pregunta va **dentro de «Una opción para ti»**, como un enlace
    discreto, mientras no se haya contestado.

**Cambia:** 0004 (un campo nuevo en el catálogo y una regla nueva en el filtro)
y 0022 (un campo nuevo en `perfil_local`)
**Depende de:** 0045 (el catálogo con las once prácticas nuevas)

---

## La decisión

1. **El instrumento:** el cuestionario de cinco preguntas de Hakim y Grahame
   (*Int J Clin Pract* 2003, 57:163), de sí o no.
   - **Dos síes o más** retiran las prácticas de final de rango. Es el corte con
     mejor sensibilidad y especificidad frente a la escala de Beighton:
     - 85 % y 84-89 % en el estudio original;
     - 91 % y 75 % en Suecia (Glans et al. 2020).
   - Las preguntas están escritas **con nuestras palabras**, tuteando y en
     femenino, como el resto de la app. Existe una adaptación al español de
     Perú (UPC) que no se ha abierto.
2. **Dónde:** dentro de «Una opción para ti».
   - Debajo de los botones sale un enlace subrayado: «Cinco preguntas de sí o
     no, para no proponerte estiramientos que no te convengan».
   - Al pulsarlo se despliegan las cinco preguntas, cada una con Sí y No, y
     debajo «Guardar respuestas» y «Ahora no».
   - «Guardar» solo se activa con las cinco contestadas.
   - **El enlace desaparece en cuanto se guardan las respuestas.**
3. **Qué se guarda:** en `perfil_local`, dentro del mismo registro que el
   perfil de nacimiento:
   ```
   cuestionario_flexibilidad: { respuestas: [5 × true|false], contestado_en: ISO }
   ```
   - Se guardan las respuestas y no el resultado, para que el resultado se
     pueda recalcular si algún día cambia el criterio.
   - Viaja con «Sacar copia» como el resto del perfil.
   - Construir o reconstruir el calendario **conserva** este campo.
4. **El resultado no se enseña nunca.** La app no diagnostica: no dice «eres
   hipermóvil» ni nada parecido. Solo deja de proponer seis prácticas.
5. **Sin respuesta, no se retira nada** (`null`). Una respuesta a medias vale lo
   mismo que ninguna.
6. **Las seis prácticas con `final_de_rango: true`:**
   - `estirar_dedos` (hacia atrás);
   - `caida_adelante` (30 s colgando);
   - `girar_tronco_sentada` (con palanca del respaldo);
   - `estirar_brazos_arriba`;
   - `postura_nino`;
   - `piernas_pared`.

   Las prácticas nuevas de la 0045 están escritas para no llegar al tope y no
   llevan la marca.
7. **El filtro** (`seleccion.js`, `candidatas`): si `contexto.hipermovilidad` es
   exactamente `true`, no salen las prácticas con `final_de_rango: true`.

## Lo que queda abierto

**Pendiente 62: cómo cambiar las respuestas después.** Al guardarlas, el enlace
desaparece, y hoy no hay otra forma de volver a ellas. Si Ana se equivoca o
cambia de idea, hace falta un camino.

## Comprobado

- **`pruebas/flexibilidad.test.mjs`**, 11 pruebas:
  - cinco preguntas y umbral de dos;
  - dos síes dan true y uno da false;
  - a medias o sin respuesta, null;
  - las seis marcadas, y solo esas;
  - con true no salen;
  - con false, null o sin decir nada, sí salen;
  - no se retira nada más;
  - el módulo de prácticas pasa el dato al filtro;
  - construir el calendario conserva las respuestas;
  - `index.html` expone la lectura y la escritura del perfil;
  - el service worker precarga `flexibilidad.js`.
- **Mutación:** fallan las pruebas que tienen que fallar si
  - se quita la regla del filtro;
  - `null` pasa a retirar;
  - el umbral pasa a 3;
  - construir borra el campo;
  - el contexto deja de llevar el dato.
- **En el navegador** (Chrome sin pantalla, 400 × 900):
  - el enlace sale con la práctica;
  - «Guardar» se activa con las cinco respuestas;
  - se guarda en `perfil_local`;
  - el enlace desaparece y no vuelve al recargar;
  - con dos síes, en 40 «Otra idea» no salió ninguna de las seis;
  - ningún error en la consola.
