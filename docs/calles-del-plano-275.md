# Las calles del plano que el sitio no dibujaba (#275, #270, #269)

Cierra lo que quedaba por leer en los planos después de los PR por tramos. Los claros que abren manzanas para estas
calles están en [`claros-viales.md`](claros-viales.md).

## Cómo se midió

Sobre el mosaico de cada plano (0,5 m por píxel), con perfiles perpendiculares al eje. En cada perfil se buscan las
corridas de tinta a los dos lados y se mide **de línea a línea**, entre centros. Un perfil es válido si tiene las dos
líneas; los demás (rótulos, bocacalles, árboles) no se cuentan. El error de lectura es de un píxel por borde.

| Calle | Hoja | Perfiles válidos | Mediana | p10–p90 | Lo que se dibuja |
|---|---|---:|---:|---:|---|
| Avenida Sucre, x 2600–4206 (Cútira) | [DCN 1936](https://archive.org/details/WCWdb_18053) | 32 de 43 | 11,75 m | 10,5–12,5 m | 11 m de x 2838 a x 4200 |
| «Sur Ocho», de la Plaza Italia a Capuchinos | DCN 1936 | 75 de 80 | 11,9 m | 10,5–12,9 m | 11,5 m |
| Avenida Sucre, de la placita Diego de Losada a Las Tinajitas | DCN 1936 | lectura cada 30–60 px | — | 9,5–12,5 m | 10,5 m de x 6195 a x 6825 |

**Sucre en Cútira.** El ancho no es uniforme: 10,5 m de x 2640 a x 2720, unos 12 m de x 3300 a x 3700 y 10,5 m en
x 3733–3805. El eje anterior, sin perfiles, se apartaba del medio. La franja de 9,5 m queda solo junto a la Plaza La
Libertad, de x 2275 a x 2838, donde los doce perfiles daban 8,92 m de mediana ([detalle](sucre-catia-plaza-275.md)).

**Unión de x 4200.** Las líneas norte y sur están en y 4893,7 y 4917 (x 4198), y en y 4902 y 4923,7 (x 4243). El tramo
de Cútira y el de El Nacimiento se juntan en (4200, 4906). La casa que entraba en la calle se recorta.

**«Sur Ocho».** Se exportaba y no se dibujaba porque 145 de 260 muestras caían sobre casas. Es la calle del plano, así
que ahora se abre en las manzanas y se dibuja. Que sea la salida a La Vega lo dice FAC, no el plano: sigue inferido.

## Lo que el plano no deja medir

- **San Martín al oeste de x 4325 (1936).** La línea norte acaba en la esquina (4325, 9548), donde la calle todavía
  mide 13,4 m. Más allá se abre a la plaza del cruce y solo queda la línea sur: no hay sección. La franja llega a
  (4333,5, 9558,5), el último punto con las dos líneas.
- **El ancho de 1911.** Razetti dibuja la San Martín con 19 m de línea a línea (38 perfiles de 38, de 17,5 a 20 m). No
  es el ancho de la calle. En 37 calles del casco, con el mismo método, ese plano da 15,5 m donde el de 1936 da 7,5 m:
  una razón de 2,07, que varía de 1,37 (p10) a 2,44 (p90). Es un signo, y como la razón no es constante tampoco sirve
  para corregirlo. El ancho de 1911 queda sin dato.
- **Los caminos de La Guaira (z) y de El Valle (w) de 1843, y el de La Vega al oeste de x 6202.** Están fuera del
  recorte calzado ([`caminos-1843.md`](caminos-1843.md), [`camino-valle-270.md`](camino-valle-270.md)). Falta un
  punto de control; con los planos disponibles no se inventa.

## Varias secciones en un mismo corte

Una etapa del registro solo admitía un eje y un ancho, y la Sucre de 1936 tiene nueve. Ahora una etapa puede llevar
`secciones`: cada una con su id, eje, ancho y lectura ([`red-vial-temporal.md`](red-vial-temporal.md)).
`validarRedVial` rechaza las incompletas y las repetidas. El eje y el ancho de la etapa son los de la sección
principal, y un test comprueba que todas coinciden con lo que dibuja el visor.
