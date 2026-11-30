## Volví a medir con **todos** los hitos puestos: la bandera no arregla esto, lo empeora

Medido el 30-11-2026 en un worktree limpio desde `origin/main` `ff08480b`, con el `ciudad.pak` y el `arboles.bin` del release `datos-2026-11-30-ff08480` (19.581 techos, 114.086 árboles). Las capturas y el guion que las saca están en la rama [`fix/hitos-efimeros-425`](https://github.com/grunch/caracas/tree/fix/hitos-efimeros-425) (`tests/e2e/capturas-efimeros.mjs`, `docs/capturas/efimeros-425/`). **No abro PR: el cambio que este issue propone no se puede hacer sin romper la R13.**

### 1. Reproduje los 16 techos, y son un artefacto de medir hito por hito

Aislando cada hito (`suprimirTechos(pak, zonasDeSupresion([hito]))` contra la vida cruda del pak) me salen **exactamente** los números del issue:

| hito | nace → muere | huérfanos aislado | épocas |
|---|---|---:|---|
| `rotunda` | 1889 → 1936 | **6** | 1936 y 1946 |
| `solar-rotunda` | 1936 → 1946 | **9** | 1946 |
| `circo-metropolitano` | 1911 → 1946 | **1** | 1946 |

(el circo me da 1, no 2, igual que la última medición del issue). Los otros doce hitos efímeros con reserva dan 0 techos.

Pero el visor no corre un hito a la vez: corre `zonasDeSupresion(HITOS)` con los 45 juntos (`src/main.js:264`). Repetí la cuenta **dejando fuera un solo hito y con todos los demás puestos**, que es lo que de verdad se ve:

| hito | huérfanos con todos los demás | árboles |
|---|---:|---:|
| `rotunda` | **0** | 0 |
| `solar-rotunda` | **0** | 0 |
| `circo-metropolitano` | **1** (1946) | 0 |

El motivo es que **el suelo de La Rotunda nunca queda libre**: `rotunda` lo ocupa en 1889 y 1911, `solar-rotunda` en 1936 y `concordia` (que no muere) desde 1946. Las seis casas y las nueve casas que el issue cuenta como huérfanas están tapadas por el hito siguiente en todas las épocas. No hay hueco que cerrar.

Y midiendo el invariante correcto sobre el pak entero —«una casa que viviría en la época *e* y que la supresión deja muerta tiene que estar bajo la zona de **algún** hito en pie en esa época»— en `main` hay en total:

- **1 techo** sin dueño: el `3827` (55 px² ≈ 14 m²) en 1946, en el solar del Circo Metropolitano;
- **11 árboles** sin dueño, todos de monte (`silvestre=1`, `nace=0`, `muere=0`), en 1936 y 1946: 3 de `puente-sucre`, 3 de `puente-dolores`, 2 de `puente-restaurador`, 2 de `puente-hierro` y 1 de una fase del `hipodromo`. **Son los árboles que faltaba medir**, y no están en los tres hitos de este issue: están en las riberas del Guaire bajo las reservas de cauce de puentes ya muertos.

### 2. El techo del circo en 1946 no es un error: es lo que decidió el #257

El techo `3827` cae justo en el borde de `U1843-0224-A0`, la manzana que la R13 retira entera en 1911 y 1936 por el circo (`clase: grande`, `decision: retirar`, ocupación 0,51 en `docs/manzanas-hitos.json`). En 1946 el campo de manzanas la vuelve a dar como manzana — y `tests/unit/manzana-vuelve.test.js` dice textualmente cómo vuelve: **«vuelve entera, sin casas ni árboles inventados»** (`cantidadCasas: 0`, `nuevas: 0`, `arboles: []`). Que esa casa no reaparezca en 1946 es esa decisión, no un descuido.

### 3. Poner la bandera rompe la R13 en 1889, 1911 y 1936

Puse `conservaLoQueLoSobrevive: true` en los tres hitos y medí. Devuelve **10 techos distintos** (no 16: los 16 cuentan dos veces las casas que pisan la rotunda y el solar):

| época | techos vivos antes → después |
|---|---|
| 1889 | 4.766 → 4.772 (**+6**) |
| 1911 | 5.847 → 5.854 (**+7**) |
| 1936 | 15.128 → 15.138 (**+10**) |
| 1946 | 19.079 → 19.080 (**+1**) |
| 1578, 1772, 1843 | sin cambio |

**Árboles: +0 en todas las épocas.** Ninguno de los tres hitos tiene un árbol que lo sobreviva, así que la bandera no mueve un solo árbol (los 11 de arriba son de los puentes y el hipódromo).

Fíjate en las épocas: **+6 en 1889 y +7 en 1911**, o sea *mientras el hito está en pie*. Eso no es «se cierra el hueco de después»: es que la reserva deja de reservar. Medí cuánto de cada huella cae dentro de la **planta** del hito (el edificio que se ve):

| techo | dentro de la planta de `rotunda` | dentro de la de `solar-rotunda` |
|---|---:|---:|
| 3888, 3889, 3890 | **100 %** | 84–88 % |
| 3891 | 82,5 % | 83,4 % |
| 3887 | 46,5 % | 89,4 % |
| 3897 | 45,7 % | 70,4 % |
| 3892, 3893, 3894 | — | 60–90 % |
| 3827 (circo) | 64,5 % de la planta, 99,5 % del recinto | — |

Las nueve casas están sobre la manzana `U1843-0264-A0`, que la R13 **conserva** (`clase: chico`, `decision: conservar`, ocupación 0,2689): el hito va dentro de ella **«sin casas ni árboles encima»**. Tres casas al 100 % dentro de la cárcel es exactamente lo que esa regla prohíbe. Y la del circo cae en la manzana que la R13 retira entera.

### 4. Se ve, y se ve mal

Mismo encuadre, mismo modo (color), misma cámara.

**1889, La Rotunda** — `main` / con la bandera: las casas genéricas atraviesan los dos anillos de la cárcel y el muro del recinto.

| antes (`main`) | después (con la bandera) |
|---|---|
| ![antes 1889](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/antes-1889-rotunda-arriba.png) | ![después 1889](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/despues-1889-rotunda-arriba.png) |

**1936, el Solar de La Rotunda** — el plano del DCN 1936 muestra la franja libre, y con la bandera el solar aparece edificado:

| antes (`main`) | después (con la bandera) |
|---|---|
| ![antes 1936](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/antes-1936-rotunda-arriba.png) | ![después 1936](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/despues-1936-rotunda-arriba.png) |

**1946, la Plaza La Concordia** — antes y después son idénticas: el hueco que el issue dice que hay ahí no existe; el sitio es la plaza, modelada entera.

| antes (`main`) | después (con la bandera) |
|---|---|
| ![antes 1946](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/antes-1946-rotunda-arriba.png) | ![después 1946](https://raw.githubusercontent.com/grunch/caracas/fix/hitos-efimeros-425/docs/capturas/efimeros-425/despues-1946-rotunda-arriba.png) |

Las ocho capturas de «después» y las doce de «antes» (incluidas las del Circo, donde el techo de 14 m² no se distingue a esa distancia) están en la rama.

### 5. La bandera también rompe un test que ya existe

`tests/unit/circo-metropolitano.test.js:34` afirma hoy que una casa nacida en 1772 sobre la reserva del circo muere al llegar el circo:

```js
expect(suprimirTechos(casa(0,1),z)[0]).toBe(1+8*4)   // con la bandera devuelve 1
```

Con `conservaLoQueLoSobrevive` en el circo, ese test falla. Es la misma regla dicha en código: la reserva **tiene** que esconder lo que pisa mientras el hito está en pie.

### 6. Entonces, ¿qué sí?

Lo que el issue ya decía en su primera versión, y que la medición confirma: **ninguna versión de la bandera arregla esto**, porque la vida de un techo es un solo tramo `[nace, muere)` y las dos opciones disponibles son malas:

- dejar el tramo de antes (lo que hace `main`): hueco después de que el hito muere;
- no esconder nada (la bandera): casas dentro del hito mientras está en pie, que es peor y además viola la R13.

Y para estos tres casos **`main` ya eligió la buena**: no queda hueco, porque el suelo lo toma el hito siguiente. El único hueco real de techos (1 casa de 14 m² en 1946) es la decisión del #257.

Propongo:

1. **Cerrar este issue** (o dejarlo solo con el punto de los árboles), porque el arreglo que pide empeora lo que hay. Si lo prefieres, puedo dejar el test de invariante que escribí (`epocasSinDueño`: una casa calcada sobre la reserva de un hito efímero tiene que estar en pie en las épocas en que ningún hito la tapa) como guardia; hoy sale en rojo para los cuatro puentes y las carmelitas, porque el defecto es del modelo de datos, no de estos tres hitos.
2. **Abrir un issue aparte por los 11 árboles de monte del Guaire**, que es lo único medido que sí falta y que nadie había contado. Ojo: tampoco se arregla con la bandera (pondría los árboles dentro del cauce y de la calzada del puente mientras el puente existe). Pide lo mismo: dos tramos de vida.
3. **El arreglo de raíz** (dos tramos de vida por techo y por árbol) merece su propio issue, con su costo: un campo más en el pak y en `arboles.bin`, y el shader de épocas leyendo dos intervalos.

### Lo que **no** verifiqué

- No corrí la prueba a mano en el sitio con una persona: las capturas las saqué con Playwright y SwiftShader, sin GPU, a 1440 × 900.
- No medí el rendimiento: no hay cambio de código que medir (la rama solo agrega un guion de capturas y PNG).
- No miré los 11 árboles del Guaire a la vista (solo en color se ven, y están lejos de los encuadres que saqué): el número sale de cruzar `arboles.bin` con las zonas `sinArboles`, no de la pantalla.
- La atribución «este árbol es de este puente» la hice con `puntoEnPoligono` sobre las zonas; no comprobé en el plano de 1936 si en esos puntos hay arbolado dibujado.
