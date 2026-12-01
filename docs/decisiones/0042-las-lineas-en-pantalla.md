# 0042 · Las líneas de tránsito en pantalla

**Fecha:** 30 de noviembre de 2026 · **Estado:** cerrada
**Origen:** las cuatro preguntas que dejó abiertas la 0041. Ana vio las tres reglas
sobre cuatro días reales de noviembre (17, 21, 8 y 14) y contestó:
1. «Vale, pues dejamos primero mi Sol, Luna o Ascendente».
2. «Me gusta la C».
3. «Enseñamos también las dudosas, aclarando que no es exacto».
4. «Búscalos y mira a ver si los puedes leer sin necesidad de que yo te lo
   envíe».

**Depende de:** 0015 (bloques A y B) · 0037 (la fuente plegada) · 0041 (el cálculo)
**No decide:** qué significa cada tránsito (ver «Lo que no se enseña»)

---

## 1. Cuáles se enseñan: dos, primero lo personal

`elegirLineas` en `cielo.js`:

1. Gana lo que toca tu **Sol, tu Luna o tu Ascendente** natales.
2. Después, tu **Medio Cielo**.
3. Luego, el resto.

A igualdad de punto, gana **el cuerpo más lento**, por grupos:
- Urano, Neptuno y Plutón;
- Quirón;
- Júpiter y Saturno;
- Mercurio, Venus y Marte;
- el Sol;
- la Luna.

A igualdad de todo, la que llega antes. Esto último no lo decidió Ana y se
dice: es el desempate más neutro que hay.

Se enseñan **dos**. Van en orden de hora; las dudosas, que no tienen hora, al
final. El día sin ninguna dice «Hoy no hay ningún tránsito exacto».

## 2. La frase: la forma C, sin interpretar

`fraseDeLinea` en `cielo.js`. Solo el hecho calculado:

| Caso | Frase |
|---|---|
| Hora exacta | «Hoy, a las 14:48, la Luna forma una cuadratura con tu Sol.» |
| Franja, segura | «Hoy, entre las 14:10 y las 14:52, la Luna forma…» (si los dos extremos dan el mismo minuto, «a las 14:10») |
| Franja, dudosa | «Puede que hoy la Luna forme una cuadratura con tu Sol: depende de tu hora de nacimiento, que no es exacta.» |
| Otro día que no es hoy | sin «Hoy»: «A las 14:48, la Luna forma…»; «Puede que ese día…» |
| La hora cae en la fecha siguiente | «a las 14:22 del domingo». El día lunar va de salida a salida de la Luna (0029), así que a menudo pasa de medianoche |

**Sin fuente para las frases.** Ana preguntó si las frases de los libros se
podían escribir con otras palabras. No se puede reescribir con sinónimos el
texto de un libro con derechos (Hand, 1976; Rudhyar): sigue siendo su texto.
Las ideas sí se pueden contar con palabras propias, citando, como en la 0040
(«Se lee como…»). Pero estas frases no cuentan ninguna idea de nadie: dicen
dónde está un planeta. No necesitan fuente de interpretación; la definición de
«tránsito» sí, y está en el punto 4.

## 3. Con franja, también las dudosas, avisando

Una línea es dudosa cuando con unas horas de la franja es exacta hoy y con
otras no (0041). Sale con «Puede que…» y el motivo: «que no es exacta». Entra
en la regla del punto 1 como cualquier otra.

## 4. La fuente: Sepharial, 1920, DÉBIL

Ana pidió buscar una fuente que se pudiera leer sin que ella la enviara.

**Hand, *Planets in Transit* (1976):** no está en abierto. Open Library solo lo
presta. Sigue SIN VERIFICAR.

**Sepharial, *Astrology: How to Make and Read Your Own Horoscope*** (Chicago,
Advanced Thought Pub. Co., 1920; dominio público):
- **Dónde se leyó:** está entero en Project Gutenberg (n.º 46963).
- **Lo que da:** su sección IV, cap. II, «The Effects of Transits», define el
  tránsito como el paso de un planeta por los lugares de la carta natal.
- **Lo que no casa con la app:** da importancia sobre todo a los planetas lentos
  sobre el Sol, la Luna, el Ascendente y el Medio Cielo, y atribuye efectos.
  Ninguna de las dos cosas pasa a la app: lo primero, porque Ana decidió otra
  cosa (0041); lo segundo, por la regla 0.2.
- **Por qué DÉBIL:**
  - se leyó la transcripción con la herramienta web, no la imagen de página;
  - la única entrada de catálogo, Center for Research Libraries (OCLC
    1055286633, ejemplar de la Library of Congress), es de otra edición
    (Filadelfia, McKay, [1913?]).

**También mirado:** el *Manual of Occultism* de Sepharial (Londres, Rider,
1914), en archive.org, tiene un capítulo «Transits and Eclipses» que dice lo
mismo en corto. No se ficha: una ficha por dato (0016 §3).

Queda en `fuentes.js` como el dato `transitos` (clase ①, bloque B). La línea se
pinta con su desplegable «Sobre esta tradición» y su «Fuente», como las demás.

## Lo que no se enseña: qué «implica» cada tránsito

Ana preguntó qué implica que la Luna forme una cuadratura con su Sol. **Ninguna
fuente leída lo dice:**
- Sepharial no trata ese tránsito.
- En al-Biruni no se ha localizado todavía ni un pasaje sobre tránsitos ni el
  de los aspectos.
- Hand sí lo trata uno por uno, pero no se ha podido leer.

Escribirlo de memoria rompería la regla 0.1. Queda en el pendiente 56 con lo
que haría falta.

## Comprobado

- `pruebas/transitos.test.mjs`, pruebas 12 a 16: la regla sobre los días 17, 21
  y 14 de noviembre; cada forma de frase; el bloque B y nunca el A.
- **Ronda de mutación:**
  - **Mueren 5 de 6 mutantes:** la regla «lento» en lugar de la de Ana, sin
    orden de hora, el artículo del sextil, sin el Ascendente, y la dudosa
    tratada como segura.
  - **Sobrevivió uno:** un desempate «segura antes que dudosa». Era
    equivalente al de la hora, porque una dudosa no tiene hora, así que se
    quitó del código.
- **En el navegador** (Chrome sin ventana, persona inventada, un día pasado):
  sale la ficha «Tránsitos» en el bloque B, sin errores, con hora exacta y con
  franja.
