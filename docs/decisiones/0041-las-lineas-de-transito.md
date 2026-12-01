# 0041 · Las líneas de tránsito: cuenta la Luna, y solo el día exacto

**Fecha:** 27 de noviembre de 2026 · **Estado:** cerrada en el cálculo; abierta en
pantalla (cuántas líneas y cuál tiene preferencia, pendiente 56)
**Origen:** pendiente 56. Ana, 18 de noviembre (debate A): en el día, «una o dos
líneas en el bloque B del tipo "hoy la Luna pasa por tu Sol natal"». Ana, 19 de
noviembre: «esto tenemos que mirarlo más extensamente, no sé qué tiene
preferencia, depende del día supongo». Medido del 19 al 21 de noviembre y
enseñado en la página «Tránsitos de cada día». Ana, 27 de noviembre, a las dos
preguntas: **«1. Sí cuentan. 2. Solo el día exacto mejor, creo yo»**.
**Depende de:** 0028 (`carta.js`, el único original) · 0029 (el día lunar va de
salida a salida de la Luna) · 0030 (la carta sin hora exacta) · 0032 (la cifra
del día lunar entero) · 0038 (Tu cielo)
**No decide:** cuántas líneas se enseñan, en qué orden ni con qué texto; ni si,
con franja, se enseñan las que dependen de la hora

---

## Las dos preguntas

1. **¿Cuentan los tránsitos de la Luna?** Sí. Con la Luna, casi no hay día sin
   ninguna línea (más abajo, los números). Ana lo sabía al contestar.
2. **Los planetas lentos, ¿solo el día exacto o todo el tiempo que están en
   orbe?** Solo el día exacto. Contados en orbe, Urano, Neptuno y Plutón estaban
   en 361 de los 365 días de 2026: la misma línea durante semanas.

## La decisión

1. **Una línea de tránsito es un paso exacto**: el instante en que la longitud
   tropical de un cuerpo, menos el ángulo de un aspecto, pasa por la longitud de
   un punto natal. **Sale el día en que cae ese instante, y ningún otro.**
2. **Transitan los once cuerpos** de `carta.js` (del Sol a Plutón, y Quirón).
   **Los puntos natales son los once cuerpos, y el Ascendente y el Medio Cielo**
   si la hora es exacta. Los aspectos, los cinco de `ASPECTOS`.
3. **El día es el de la pantalla**: en `dia`, el día lunar, de `dia.empieza` a
   `dia.termina` (0029, 0032). El intervalo es `[empieza, termina)`: un paso
   justo en la salida de la Luna es del día que empieza.
4. **No interviene `ORBE`.** Un paso exacto no tiene orbe. Esto cambia lo que
   decían la 0035 y el pendiente 44: que las líneas del bloque B «usan justo el
   cálculo con que se validó» `ORBE` (tránsitos del día en orbe de 1°). Con la decisión de
   Ana ya no lo usan. La segunda parte del 44 —`ORBE` entre los cuerpos de una
   misma carta, sin validar por separado— sigue abierta igual.
5. **El cálculo vive en `carta.js`** (0028): `transitosExactos` con hora exacta,
   y `transitosEnVentana` con franja. `cielo.js` les pone nombre y elige el caso:
   `transitosDelDia(nacimiento, empieza, termina)`. Da **todas** las líneas del
   día, en orden de hora. Elegir cuáles se enseñan es de la pantalla, y está sin
   decidir.

## Sin hora exacta

Con franja (0030), cada cuerpo natal no es un punto sino un arco: el de los dos
extremos de la franja. El de la Luna mide unos 1,5°; el de los demás, mucho menos.
Por eso un tránsito puede ser:

- **seguro**: lo que recorre hoy el cuerpo que transita cubre el arco entero, así
  que el paso cae hoy sea cual sea la hora de nacimiento dentro de la franja. Da
  la hora como «entre» el paso por un extremo y el paso por el otro;
- **según la hora**: lo recorrido toca el arco solo en parte. Puede ser exacto
  hoy o no. No da hora.

Es el mismo criterio que ya usa «Tu cielo» con los aspectos natales de una franja:
`seguro`, y «según la hora» cuando no lo es. **Si en pantalla salen también las
líneas que dependen de la hora es una pregunta para Ana**, porque con un cuerpo
lento son muchas. Con la persona inventada y la franja de 06:00 a 09:00, en los
352 días lunares que empiezan en 2026 hay 1470 seguras y 300 según la hora, y 79
de esas 300 son de Quirón; 66 de ellas, el mismo sextil a la Luna natal: Quirón va
tan despacio que pasa 66 días lunares de 2026 tocando ese arco.

## Los números

`herramientas/medir-transitos.mjs`, persona inventada, 13 puntos natales, 2026.
Los días lunares son los de la app, desde su observador.

| | Día lunar de la app | Día civil de Madrid |
|---|---|---|
| Días | 352 | 365 |
| Tránsitos exactos | 1824 | 1828 |
| Por día: media · mediana · máximo | 5,18 · 5 · 12 | 5,01 · 5 · 11 |
| **Días sin ninguno** | **3** (los que empiezan el 3 de enero, el 30 de junio y el 14 de noviembre) | **2** (18 de enero y 1 de julio) |
| De la Luna | 1392 (3,95 por día) | 1394 |
| Del Sol | 104 | 104 |
| De Mercurio, Venus y Marte | 288 | 290 |
| De Júpiter y Saturno | 24 | 24 |
| De Urano, Neptuno y Plutón | 8 | 8 |
| De Quirón | 8 | 8 |
| Sin la Luna: media · días sin ninguno | 1,23 · 109 | 1,19 · 107 |

La columna civil repite, tránsito a tránsito y día a día, la medida del 19 al 21
de noviembre, que se hizo con otro código (su propio bucle, con interpolación
lineal). Está guardada en `pruebas/datos/transitos-2026-medida-independiente.json`
y la prueba 1 la compara entera.

**El día vacío existe, pero apenas: 3 de 352.** El criterio del proyecto («un
sistema que nunca calla no puede ser contradicho por los datos») queda cumplido
por los pelos. Es consecuencia de la pregunta 1, y Ana la contestó con este
número delante (2 de 365, en días civiles).

## Cómo se buscan los pasos

- Se muestrea cada hora, en horas enteras desde 1970, como la sección 9 de
  `carta.js`. Cada cambio de signo de la desviación se afina por bisección hasta
  1 ms.
- El cuerpo más rápido, la Luna, va a menos de 0,7° por hora, y dos pasos del
  mismo cuerpo por el mismo aspecto al mismo punto están separados por días. El
  único paso que podría perderse es el de un planeta que se para justo encima
  de un punto y da la vuelta sin cruzarlo: entonces no hay instante exacto.
- **Ronda de mutación del 27 de noviembre**, sobre `pruebas/transitos.test.mjs`:
  - **Mueren 8 de 9 mutantes:**
    - sin la guarda del salto de +180 a −180;
    - con el borde del intervalo cerrado;
    - sin bisección;
    - con «seguro» con `||`;
    - sin descartar lo que no toca el arco;
    - sin los bordes en lo recorrido (lo mata la prueba 11, añadida por él);
    - sin Quirón;
    - con la rejilla sin atar al reloj.
  - **Sobrevive uno:** la rejilla de 6 h en vez de 1 h da lo mismo en todo 2026.
    La hora no hace falta para ningún caso medido. Se deja por margen, y se dice.

## Lo que queda para la pantalla (pendiente 56)

1. **Cuántas líneas y cuál primero.** La página «Tránsitos de cada día» tiene
   tres reglas para mirarlo, con la casilla «en orbe» apagada, que es lo que
   decidió Ana:
   - de lo más lento a lo más rápido;
   - una de la Luna y otra del resto;
   - primero tu Sol, tu Luna o tu Ascendente.
2. **El texto de cada línea.** «Hoy la Luna pasa por tu Sol natal» sirve para la
   conjunción; los otros cuatro aspectos necesitan su forma. Si dice la hora,
   ¿cuál?
3. **Con franja**, si salen las que dependen de la hora.
4. **La fuente.** Hand, *Planets in Transit*, sigue SIN VERIFICAR (`docs/12`).
   Ninguna línea llega a pantalla sin ficha (regla 0.1).
