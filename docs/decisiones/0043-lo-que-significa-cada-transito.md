# 0043 · Lo que significa cada tránsito

**Fecha:** 1 de diciembre de 2026 · **Estado:** cerrada para lo que hay fuente;
abierta para el resto (pendiente 56, Hand)
**Origen:** la ficha de los tránsitos (0042). Ana, 1 de diciembre, en varios
mensajes:
- «Dime qué implica que la Luna forme cuadratura con mi Sol».
- «Magia»: investigarlo a fondo, en la astrología que estamos tratando. Cada
  tradición va por separado.
- «Si es creciente, solo lo creciente; la menguante, que se explique cuando sea
  la menguante. Quiero que la información sea concreta sobre los tránsitos que
  toquen en ese momento.»
- «Quiero saber lo que significan todos los aspectos.» Escribirlo como «la
  tradición lo lee como…».
- **Las tres reglas, en sus palabras:**
  - «Solo el carácter y el ánimo.»
  - «Si es de la natal, lo dejamos para la natal solamente.»
  - «En las parejas sin texto, de momento mejor no poner nada; ya pondremos
    cuando tengamos la información de Hand.»

**Depende de:** 0040 (lo que significa lo de hoy) · 0041 y 0042 (las líneas)
**Investigación:** `claude/investigacion-aspectos.md` y
`claude/significados-por-pareja.md`, en el proyecto Calendario.

---

## La decisión

1. **Creciente y menguante** van en la propia línea: «la Luna forma una cuadratura
   creciente con tu Sol».
   - **Creciente:** el cuerpo de hoy va por delante del punto natal, de 0° a 180°
     en el orden de los signos.
   - **Menguante:** va por detrás, de vuelta a juntarse con él.
   - **Ni lo uno ni lo otro:** la conjunción y la oposición.
   - `carta.js` da el campo `fase` en cada tránsito.
2. **«Sobre estos tránsitos»** solo habla de las líneas de ese día que tienen texto
   propio en una fuente leída. Para cada una, en este orden:
   - el aspecto;
   - creciente o menguante, solo lo que toca;
   - el texto propio de la pareja.
   Una línea sin texto propio no enseña nada, ni siquiera el aspecto suelto.
3. **Lo de siempre** (qué es un tránsito, cómo se cuenta) y **la fuente** van en
   otro desplegable dentro del primero, «Más información».
4. **Se cuenta como lectura de la tradición,** con causas y efectos tal como los
   cuenta. **Solo carácter y ánimo:** ni salud, ni sucesos, ni muertes. La regla
   0.2 sigue igual: la app no relaciona el cielo con los registros de Ana; contar
   lo que dice un libro no es eso.
5. **Lo natal, a la natal.** Lo que Heindel (1918) lee de cada pareja en la carta
   de nacimiento irá a «Tu cielo», en otra tanda. No se usa para los tránsitos.

## Las parejas con texto propio, hoy

| Familia | Cuándo | Qué dice | Fuente |
|---|---|---|---|
| **La Luna con tu Sol** | los cinco aspectos, creciente y menguante (8 casos) | la figura de la fase lunar que forma, medida desde tu Sol, y en qué parte del mes lunar la pone la tradición: de la nueva al cuarto creciente, húmeda; hasta la llena, cálida; hasta el cuarto menguante, seca; hasta la nueva, fría | Ptolomeo, *Tetrabiblos* I.8. Él habla de la Luna respecto al Sol del cielo; medirla desde el Sol natal es una comparación de la app, y el texto lo dice |
| **Los pasos de Sepharial** | conjunción de Urano, Marte, Saturno o Neptuno con tu Venus o tu Mercurio (8 casos) | lo que la tradición lee en el carácter y el ánimo: enamoramiento, amor apasionado, decepción, enredos; melancolía, excitación e impulsividad, mente terca, sensación de estar vigilado | Sepharial (1920), secc. IV, cap. II |

**Los textos de los cinco aspectos:** los que Ana aprobó el 1 de diciembre
(Ptolomeo I.16, al-Biruni §374-375, Lilly, Sepharial; la lectura moderna, de
Rudhyar).

**Creciente y menguante:** Rudhyar, *The Astrology of Transformation*, cap. 7.
Obra con derechos: solo la idea.

**Todas las fuentes son DÉBIL:** se leyeron con la herramienta web, no en imagen
de página.

**Lo que se quitó de Sepharial por no ser carácter ni ánimo:** la pérdida o el
duelo (Saturno sobre Venus) y la traición de otros (Neptuno sobre Mercurio).

## Lo que queda

- **Hand, *Planets in Transit*:** Ana lo saca en préstamo y lo sube. Con él, el
  resto de parejas, contado con palabras propias.
- **«Tu cielo»:** las lecturas natales de Heindel, solo carácter y ánimo.

## Comprobado

- `pruebas/transitos.test.mjs`, pruebas 17 a 19:
  - la fase, contra la separación medida en cada tránsito de enero y febrero de
    2026;
  - los textos, en orden;
  - lo creciente sin nada de menguante, y al revés;
  - nada sin texto propio;
  - en lo visible, ni autores ni salud.
- **Ronda de mutación:** mueren los 5 de 5 (fase al revés, Sepharial en cualquier
  aspecto, aspecto suelto, cuarto cambiado, menguante que habla de creciente).
- **En el navegador**, con la persona inventada:
  - el 20 de noviembre, la cuadratura menguante de la Luna con su Sol sale solo
    con lo menguante;
  - el 17, Urano sobre su Venus.
