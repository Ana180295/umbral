# 0044 · Los tránsitos al bloque A, y la puerta del día

**Fecha:** 2 de diciembre de 2026 · **Estado:** cerrada; la puerta, abierta
mientras se prueba
**Origen:** pendiente 58.
- Ana, 1 de diciembre: «ponemos los tránsitos arriba, en el apartado de zodiaco
  tropical, si es en ese donde van».
- Se le explicó el choque con la 0015: «los aspectos del día con lo natal» eran,
  por definición, del bloque B, para que no influyeran en lo que anota.
- Ana, 2 de diciembre: **«Planteo llevarlos al bloque A, y caparlo todo para que
  no se pueda ver sin anotar, para que nada influya, aunque ahora mismo para las
  pruebas, mejor dejarlo todo abierto para que lo podamos ir viendo y comprobando
  sin necesidad de forzar el cuestionario».**

**Cambia:** 0015 (los dos bloques de la pantalla 5 y la puerta del bloque B) y
0042 (las líneas, en el bloque B)
**Depende de:** 0023 y 0029 (la casilla de cierre, todo el día lunar de hoy)

---

## La decisión

1. **Los tránsitos van al bloque A, justo debajo del zodiaco tropical,** que es su
   tradición: longitudes tropicales y aspectos de Ptolomeo.
   - `fuentes.js`: `transitos.bloque = "A"`.
   - `pintarTradiciones` deja un hueco detrás de la ficha del zodiaco tropical,
     y `pintarTransitos` pinta en él cuando ha leído el perfil.
   - Sin zodiaco tropical a la vista, el hueco va al principio del bloque A.
2. **La protección pasa del bloque B a toda la pantalla.** La 0015 protegía lo
   anotado escondiendo el bloque B hasta cerrar el día. Con la puerta cerrada,
   en el día de hoy no se ve **nada** de la pantalla del día, ni el bloque A ni
   el B, hasta marcar la casilla de cierre. Los días pasados se ven, como antes
   el bloque B.
3. **Ahora, la puerta está abierta** (`PUERTA_DEL_DIA = "abierta"` en
   `index.html`).
   - Los dos bloques se ven siempre y la casilla no sale.
   - Así Ana puede comprobarlo todo sin rellenar el cuestionario.
   - Cerrarla es cambiar una palabra, cuando Ana lo diga.
4. **«Tu cielo» no entra en la puerta.** Es la carta natal, igual todos los días;
   la 0015 ya la daba por segura («un sesgo constante no puede fabricar
   correlaciones falsas»). Si Ana quiere cerrarla también, es otra decisión.

## Lo que hay que saber mientras la puerta está abierta

Lo que Ana anote estos días ha podido verse influido por lo que la pantalla
enseña. Es justo lo que la 0015 quería evitar. Mientras dure la fase de
pruebas, conviene no tomar esos días como datos limpios, o marcarlos.
**Pendiente 59:** decidir cómo, antes de cerrar la puerta.

## Comprobado

- **`pruebas/puerta.test.mjs`**, con el renderizador real recortado de
  `index.html`:
  - abierta, hoy se ve todo y no hay casilla;
  - sin decir nada, abierta;
  - cerrada, hoy no se ve nada hasta marcar la casilla;
  - cerrada, un día pasado se ve;
  - el hueco de los tránsitos va justo después del zodiaco tropical;
  - la casilla abre los dos bloques.
- **`casilla.test.mjs` 1** y **`transitos.test.mjs` 15**, ajustadas a la 0044.
- **En el navegador** (Chrome sin ventana, persona inventada, hoy):
  - bloque A: «Zodiaco tropical», «Tránsitos», «Zodiaco sidéreo»…;
  - los dos bloques a la vista, sin casilla y sin errores.
