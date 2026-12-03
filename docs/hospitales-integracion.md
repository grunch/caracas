# Tres hospitales: la Caridad de mujeres, el Civil del Hoyo y el Linares (#350, #351, #352)

Evidencias por etapa, lecturas de los planos y medición de R13 de los tres hitos de
`src/hitos/datos/hospital-caridad.js`, `hospital-civil-hoyo.js` y `hospital-linares.js`. Las citas se
cotejaron el 2-12-2026 contra el texto de las páginas enlazadas. Las posiciones son píxeles del mosaico de 1936
(0,5 m por píxel); los planos de 1889 y 1911 se leyeron ya calzados a ese mosaico
(`fuentes/derivados/<año>/calzado.tif`, RMS dejando uno fuera de 7,64 m y 6,71 m).

Fuentes:

- **E06**: Roger Escalona, «Los hospitales de Caracas hasta 1891», Revista de la Sociedad Venezolana de
  Historia de la Medicina (2006), <https://revista.svhm.org.ve/ediciones/2006/1-2/art-3>.
- **S53**: «Hospitales del Distrito Federal», Revista de la SVHM 1(1), 1953,
  <https://revista.svhm.org.ve/ediciones/1953/1/art-3/>.
- **G06**: Pedro Manrique Lander y otros, «Breve recuento histórico de la Cruz Roja Venezolana, del Hospital
  “Carlos J Bello” y del posgrado de cirugía general», Gac Méd Caracas 114(4), 2006, pp. 324–338,
  <https://saber.ucv.ve/ojs/index.php/rev_gmc/article/view/18600/144814484989>.
- **M89**: plano de Mestre de 1889 (`fuentes/mapas/1889-bnf-mestre`); **R11**: plano de Razetti de 1911
  (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`); **P36**: plano DCN de 1936 (mosaico del repo).

## Hospital de la Caridad para mujeres (#350)

| Etapa | Qué dice la fuente | Fecha del documento / del hecho | Certeza |
|---|---|---|---|
| Obra | «La construcción se inició el 8 de diciembre de 1685 en un solar que lindaba con el Hospital de San Pablo»; abre el 17-12-1691, «con ocho camas, contando con una sala para enfermas» (E06) | 2006 / 1685–1691 | fechas: alta |
| Vecindad | El Hospital de San Pablo lindaba al este con la iglesia y al oeste con «el hospicio y Hospital de Mujeres» (E06); «El Hospital de San Pablo y el de Mujeres, eran vecinos» (S53) | 2006, 1953 | alta |
| 1772 | «para 1772 el Obispo Martí, durante su visita pastoral, informa de la presencia de doce» (E06) | 2006 / 1772 | en pie: alta; forma: sin fuente |
| 1812–1814 | El informe de José Domingo Díaz de 1814 «encontró todos los hospitales derrumbados» (E06) | 2006 / 1814 | estado entre 1812 y 1843: **sin verificar** |
| 1889 | M89, n.º 26 bis «Hospital de mujeres»: faja de 18 × 50 m que atraviesa la cuadra, ~50 m al oeste de donde estuvo San Pablo | 1889 | lugar: alta |
| Cierre | Demolido San Pablo (1876), el de mujeres «siguió en funciones hasta que en 1891 se trasladaron las pacientes al recién inaugurado Hospital Vargas» (E06) | 2006 / 1891 | alta |

**Lectura de M89.** Esquinas de la faja (px): (8233,8 · 7627,5), (8267,5 · 7637,5), (8251,3 · 7733,8),
(8215,0 · 7728,8); 17,9 m de frente medio y 50,2 m de fondo medio. El hito usa 18 × 50 m con el eje del frente
(0,978 · 0,209) y va **8 m al norte** del centro leído, (8241,9 · 7681,9) → (8245,2 · 7666,2), para que el frente
quede sobre la línea de fachada norte de `U1772-0051` (de 8168,5 · 7596,7 a 8396,9 · 7650,2): Mestre lo dibuja
dando a la calle y la manzana del mapa es más honda que la del plano.

**Lo que no tiene fuente**: la planta (las cuatro crujías y el patio de 6 × 38 m son una convención; Mestre rellena
la faja entera), la altura, los tejados y los vanos. No se identificó ninguna vista de época. En 1772 y 1843 va la
huella de 1889 por continuidad: la leyenda del plano de 1843 no lo nombra y la del de 1772 no está transcrita.
El Hospital de San Pablo, entre este y la iglesia, no se modela (tampoco lo hace `san-pablo.js`).

## Hospital Civil para hombres de la esquina del Hoyo (#351)

| Etapa | Qué dice la fuente | Fecha | Certeza |
|---|---|---|---|
| 1839 | «se dispuso la refacción y acondicionamiento del edificio municipal que servía de Cuartel de Milicias» para hospital de Caridad para hombres (E06) | 2006 / 6-12-1839 | alta |
| Linderos | «al oeste la calle Leyes Patrias (Calle norte 2 – sur 2), al norte la calle Unión», «al sur la Cárcel Pública, que después se denominó La Rotunda» y «al este una casa de particulares en la esquina del Hoyo» (E06) | 2006 | alta |
| 1889 | M89, n.º 29 «Hospital civil», al norte del n.º 30 «Cárcel»; su esquina noroeste da a la rotulada «Hospital» (M89) y «El Hospital» (P36) | 1889 | alta |
| 1890 | «el Hospital Civil para hombres de la esquina del Hoyo» (S53) | 1953 / 1890 | alta |
| Cierre | los pacientes «fueron traslados al Hospital Vargas en 1891» (E06) | 2006 / 1891 | alta |
| 1911 | R11, n.º 40 «Cuartel del Hoyo» en el mismo solar | 1911 | que sea la misma fábrica: **sin fuente**; no se prolonga |

**Lectura de M89.** La mancha 29 mide 61,6 × 50,7 m (centro 8602,5 · 8382,9). Mestre dibuja la cuadra de 29 y 30
más larga que la del mapa, así que no cabe entera: el frente de 49 m va sobre la línea de fachada norte de
`U1843-0264-A0` (de 8563,7 · 8337,4 a 8774,2 · 8375,6), **14 m al sur** de donde lo deja el calce, que lo ponía
encima de la calle Unión, y el fondo queda en 40 m para no pisar la huella de La Rotunda (que el repo toma de
Razetti, posterior a la ampliación de la cárcel). En 1843 va por continuidad: el decreto es de 1839 y el plano
que lo dibuja es el de 1889.

## Hospital Linares, Militar y de la Cruz Roja (#352)

| Etapa | Qué dice la fuente | Fecha | Certeza |
|---|---|---|---|
| 1893 | «La actual sede del hospital inicia su historia con su edificación en 1893», Hospital de Niños o Linares (G06); «inaugurado el 23 de julio de 1893», «entre las esquinas de Paradero y Puente Anauco» (E06); «entre Cervecería y Paradero» (S53) | 2006, 1953 | alta |
| 1910–1911 | «En 1910 fue adquirido el inmueble por el Gobierno Nacional para destinarlo al Hospital Militar y Naval» (E06); R11, f «Hospital Militar» | 1911 | alta |
| Salida de los militares | «hasta 1931, cuando fue mudado a la esquina de Poleo» (E06) **contra** «el Hospital Militar de Caracas., que estaba en el edificio del antiguo Hospital Linares» en 1934 (S53) | — | **contradicción abierta** |
| 1935–1936 | Gómez «accede a darle la casa a la Cruz Roja» y «ordena al Ministerio de Obras Públicas lo reforme», con «demoliciones al fondo»; el 14-2-1936 «estaban terminadas las modificaciones hechas al edificio del Paradero» (S53); «En 1936, el instituto fue reinaugurado» (G06) | 1953, 2006 | reforma: alta; Cruz Roja en marzo de 1936: probable, sin fecha |
| 1936 | P36 rotula «Hospital Militar» el edificio entre «Cervecería» y «Para[dero]» | 3-1936 | lugar y contorno: alta |
| Nombre | Carlos J. Bello: 1936 según S53, propuesta de 1940 según G06 | — | las dos antes de 1946 |

**Lectura de R11** (marco del hito: eje (0,4512 · −0,8924), desde la calle hacia el fondo; origen de la lectura en
12262 · 7343): mancha roja de 33 × 47 m (a 35–82, b −10–23) con un saliente de 10 × 12 m hacia la calle.
**Lectura de P36**: contorno con dos patios, una ranura de 5 m entre el bloque de los patios y el bloque este, un
ala al oeste del fondo y un cuerpo diagonal de 49 × 10,8 m sobre la quebrada; los cuerpos están en
`CUERPOS_LINARES`. Razetti pone el frente unos 20 m más atrás que el plano de 1936, más que los dos calces: puede
ser lo esquemático de sus manchas o la reforma de 1935–1936; no se sabe. Qué parte es la de 1893 tampoco: S53 dice
que el Linares «ocupaba solo la parte antigua del actual edificio», sin decir cuál.

**Altura**: un piso alto con azotea, 7 m, estimado sobre la foto sin fecha de la fachada de G06 (fig. 1), que no
tiene licencia para reproducirse; vanos, zócalo y el remate del cuerpo central no se modelan. El saliente
oriental del bloque este (unos 10 × 20 m junto a la calle) queda fuera: el rótulo de P36 lo tapa.

## R13: ningún hito sobre una manzana

`node tools/hitos-manzanas-tabla.mjs` sobre los informes del release `datos-2026-12-01-1bc80d4`, en `main`
(45ab6ddc) y en la rama: diez filas nuevas, ninguna manzana nueva retirada antes de 1936, y las filas que cambian
son solo la ocupación de las manzanas que comparten (San Pablo y el Teatro Municipal en `U1772-0051`, La Rotunda
en `U1843-0264-A0`).

| Época | Hito | Manzana | Recinto en la manzana | Ocupación | Clase / decisión |
|---|---|---|---|---|---|
| 1772, 1843, 1889 | hospital-caridad | `U1772-0051` | 100 % | 10 %, 11 %, 23 % | chico / conservar |
| 1843, 1889 | hospital-civil-hoyo | `U1843-0264-A0` | 95 % | 14 %, 41 % | chico / conservar |
| 1911 | hospital-linares | `M4-0283-A0` | 65 % | 29 % | a caballo / conservar |
| 1936, 1946 | hospital-linares | `M4-0283-A0` | 58 % | 69 % | grande / **retirar** |
| 1936, 1946 | hospital-linares | `U1843-0203-A0` | 8 % | 6 % | roce / conservar |

En 1911 el 35 % del recinto del Linares cae fuera de toda manzana; `tools/geo/solar_hitos.py` le da el solar a
`M4-0283-A0` (la que tiene más de la mitad) al regenerar los datos, como a los demás hitos. Antes de mover el
frente, el Hospital Civil quedaba a caballo de `U1843-0264-A0` (68 %) y `U1772-0076` (11 %, la cuadra del otro
lado de la calle Unión).
