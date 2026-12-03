# Cuatro casas de asistencia: Beneficencia, Huérfanos, Mendigos y Manicomio (#348, #349, #353, #355)

Evidencias por etapa, lecturas de los planos y medición de R13 de los cuatro hitos de
`src/hitos/datos/asistencia.js`, con sus marcas (`src/asistencia-datos.js`) y fichas (`src/asistencia-fichas.js`).
Las citas se cotejaron el 3-12-2026 contra el texto de las páginas enlazadas. Las posiciones son píxeles del
mosaico de 1936 (0,5 m por píxel). Los planos de 1889 y 1911 se leyeron ya calzados a ese mosaico
(`fuentes/derivados/<año>/calzado.tif`, RMS dejando uno fuera de 7,81 m y 6,89 m), y el de 1946 sobre
`public/plano/1946/grande.webp` (calce de RMS 2,07 m). Las lecturas en números y los contornos de 1946 están en
`docs/asistencia-georreferencia.json`.

Fuentes:

- **E06**: Roger Escalona, «Los hospitales de Caracas hasta 1891», Revista de la SVHM (2006),
  <https://revista.svhm.org.ve/ediciones/2006/1-2/art-3>.
- **S53**: «Hospitales del Distrito Federal», Revista de la SVHM 1(1), 1953,
  <https://revista.svhm.org.ve/ediciones/1953/1/art-3/>.
- **SIG**: María F. Sigillo, «El Asilo de Huérfanos de Caracas» (2013),
  <http://mariafsigillo.blogspot.com/2013/03/el-asilo-de-huerfanos-de-caracas.html>.
- **IAM**: IAM Venezuela, «Oncológico Luis Razetti» (2016), <https://iamvenezuela.org/2016/09/oncologico-luis-razzetti/>.
- **FACo**: Fundación Arquitectura y Ciudad, «1936• Instituto de Oncología Luis Razetti»,
  <https://fundaayc.com/2018/06/13/1936-instituto-de-oncologia-luis-razetti/>.
- **FACp**: Fundación Arquitectura y Ciudad, «1938• Hospital Municipal Psiquiátrico, Lídice»,
  <https://fundaayc.com/2018/11/29/1938-hospital-municipal-psiquiatrico-lidice/>.
- **GUIA**: Caracas del valle al mar, ficha 84, <https://guiaccs.com/en/obras/psychiatric-hospital/>.
- **M89**: plano de Mestre de 1889 (`fuentes/mapas/1889-bnf-mestre`); **R11**: plano de Razetti de 1911
  (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`); **P36**: plano DCN de 1936 (mosaico del repo);
  **P46**: plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`); **SOSA**: «Caracas
  Monumental» de Ramón Sosa B. (`fuentes/mapas/1935-uwm-agsl-caracas-monumental-sosa`, fechado 1935 en el repo,
  con sello del 25-10-1937; sin licencia establecida, solo se lee).

## Casa Nacional de Beneficencia (#348)

| Etapa | Qué dice la fuente | Fecha del documento / del hecho | Certeza |
|---|---|---|---|
| Fundación | Decreto del 14-12-1865, 20-2-1870 o 1874, según la fuente (E06, S53) | 2006, 1953 | fecha: **sin resolver**; no la usa el mapa |
| Lugar | Al pasar el oratorio de San Felipe Neri al templo de Santa Teresa, «se eligió el inmueble situado en la calle Oeste 5, entre las esquinas de Mercedes y Salas» (E06) | 2006 | alta |
| 1876 | «64 mujeres y 10 hombres todos inválidos; su local era propio» (S53) | 1953 / 1876 | alta |
| 1889 | M89, n.º 19 «Casa de Beneficencia»: un cuadro de 52,4 m de frente y 51,2–53,3 m de fondo en la esquina noreste de Salas | 1889 | lugar y huella: alta |
| 1911 | R11, g «Beneficencia» en la lista de hospitales: mancha roja en dos cuerpos, unos 71 × 60 m, en la misma esquina | 1911 | lugar: alta; huella: mayor que la de 1889 |
| 1936 | P36: conjunto con patios en la esquina, unos 69 × 78 m, sin rótulo; SOSA rotula «Beneficencia» el edificio de la esquina de Salas | 1936 / 1937 | lugar: alta |
| 1946 | Ningún plano ni texto la sitúa; después funcionó ahí el Puesto de Socorro de Salas (E06), sin fecha | — | **sin fuente**: no se dibuja |

**Qué dibuja el código**: de 1889 a 1936, el cuadro de Mestre (53 × 52 m) con cuatro crujías de un piso (8 m de
crujía, 6 m de alto y tejado de 2,4 m) alrededor de un patio de 37 × 36 m. Las crujías son interpretativas: Mestre
y Razetti rellenan la huella entera. Miden 8 m porque es la franja que el modo a pie hace chocar junto a cada lado de
un hito con patio (`CRUJIA_HITO_M` en `src/a-pie.js`): así el patio que se camina es el que se ve. Las manchas de 1911 y 1936 son mayores y no se dibujan, porque no se sabe qué
parte era la casa y qué parte anexos o casas vecinas. El frente queda a menos de 1,5 m del borde norte de la calle
Oeste 5 del plano de 1936 (de 8790 · 5866 a 8980 · 5901) y todo el recinto queda al este de la calle Salas.

## Asilo de Huérfanos (#349)

| Etapa | Qué dice la fuente | Fecha del documento / del hecho | Certeza |
|---|---|---|---|
| Fundación | «El 24 de julio de 1878 el doctor Agustín Aveledo fundó el Primer Orfelinato en Venezuela», primero en la casa n.º 58, de Portillo a Terrero (SIG) | 2013 / 1878 | alta |
| 1889 | M89, n.º 22 bis «Asilo de Huérfanos»: mancha de unos 23 × 15 m al norte de la calle que va de Portillo a Dos Pilitas, con el centro calzado en 8538,5 · 4683 | 1889 | lugar: alta; forma: distinta de la de hoy |
| 1892 | SIG cita El Cojo Ilustrado del 15-3-1892 sobre la compra de una casa para el Asilo | 2013 / 1892 | **sin verificar** en el original |
| 1911 | R11, m «Asilo de Huérfanos»: mancha roja de unos 30 × 42 m (x 8430–8492, y 4590–4677), al norte de la misma calle, unos 38 m al oeste de la de 1889 | 1911 | lugar: alta |
| 1953 | «fundado por el Licenciado Agustín Aveledo entre las esquinas de Portillo y Dos Pilitas, donde actualmente se haya aún» (S53) | 1953 | alta |
| Hoy | «El núcleo original de la edificación es de planta cuadrada de aproximadamente 28 m por 28 m», patio de «unos 11 m por 7 m»; la segunda planta en U es de hacia 1993 (SIG) | 2013 | medidas: aproximadas |

**Qué dibuja el código**: desde 1911, el núcleo de 28 × 28 m de un piso (crujías de 10,5 m al frente y al fondo y
de 8,5 m a los lados, 6 m de alto) alrededor de un patio de 11 × 7 m. En el modo a pie choca entera, sin patio: el patio es menor que el que ese modo deja
caminar. El frente va sobre el borde norte de la calle
que dibuja el plano de 1936 (de 8360 · 4666 a 8580 · 4702) y el recinto queda centrado en la mancha de Razetti. En
1889 solo hay marca, en el centro de la mancha de Mestre, con su límite R9 en `specs/reglas/limites-1889.json`: la
mancha no se parece al núcleo de hoy y no se sabe qué casa era. En 1936 y 1946 va por continuidad (S53), porque el
plano de 1936 no lo rotula y dibuja la cuadra como un frente corrido de casas con patios.

**Correcciones al issue**: el n.º 22 bis de Mestre no está junto al Panteón (ese es el n.º 22). Está entre Portillo
y Dos Pilitas. La escultura del pórtico es de San Vicente de Paúl (SIG). No se modela, porque no tiene medida.

## Asilo de Mendigos de Cotiza, en 1946 Escuela Nacional de Enfermeras (#355)

| Etapa | Qué dice la fuente | Fecha del documento / del hecho | Certeza |
|---|---|---|---|
| Obra | «En 1934 comienza la construcción del Asilo de Mendigos de Caracas en Cotiza», proyecto de Luis Eduardo Chataing (IAM; FACo) | 2016 / 1934 | alta |
| 1936 | P36 rotula «ASILO DE MENDIGOS» un contorno rayado en Cotiza (x 10400–10625, y 3800–3940), y aparte «VIEJO ASILO DE MENDIGOS» unos 430 m al sur-sureste (x 10720–10950, y 4580–4700) | 1936 | lugar: alta; qué estaba hecho en marzo: **sin fuente** |
| 1938–1954 | «estuvo listo para 1938. Nunca se abrió»; Escuela Nacional de Enfermeras «desde 1940 hasta 1954»; «construcción neocolonial» de «dos pisos y un patio central» (IAM) | 2016 | alta |
| 1946 | P46 rotula «ESCUELA NAC. DE ENFERMERAS» el edificio de Cotiza y «ASILO DE MENDIGOS» el viejo | 1946 | alta |
| Desde 1956 | Instituto de Oncología Luis Razetti (IAM; FACo) | 2016 | alta |

**Qué dibuja el código**: en 1936, solo la marca «Asilo de Mendigos», con su límite R9 en
`specs/reglas/limites-1936.json`. Lo que se ve ahí son los volúmenes genéricos que los datos sacan del rayado del
plano (#482), no un modelo. En 1946 dibuja la envolvente de techo plano del contorno del plano de 1946 (4.705 m², 21
piezas convexas, sin patios), a 9 m: dos pisos estimados a 4,5 m. El «Viejo Asilo de Mendigos» no se modela. Una
tesis de 2024 lista un «Asilo de Mendigos» funcionando de 1936 a 1956; seguramente es el viejo, que el plano de
1946 sigue rotulando así.

## Manicomio de Catia, en 1946 Hospital Psiquiátrico (#353)

| Etapa | Qué dice la fuente | Fecha del documento / del hecho | Certeza |
|---|---|---|---|
| 1892 | Los enfermos de Los Teques «fueron alojados en el edificio del antiguo Hospital Militar u Hospital de Sangre en Catia, fundándose así el “Asilo de Enajenados” de Caracas» (S53) | 1953 / 1892 | alta |
| 1911 | R11, k «Manicomio»: mancha esquemática al borde de la hoja (esquinas 5586 · 3064, 5686 · 3107, 5660 · 3143, 5576 · 3097), unos 90 m al sureste del rótulo de 1936 | 1911 | lugar: aproximado |
| 1931–1938 | Se dispuso «construir dicho manicomio en el sitio del antiguo asilo» (S53); proyecto de Carlos Raúl Villanueva y Herman Blasser (GUIA); «Luego de seis años de trabajos se concluye la construcción» (FACp) | 1953, s. f. | alta |
| 1936 | P36 rotula «MANICOMIO» (5543 · 2946) un conjunto rayado grande (x 5390–5730, y 2730–3120) | 1936 | lugar: alta; qué era viejo y qué nuevo: **sin fuente** |
| 1946 | P46 rotula «HOSPITAL PSIQUIATRICO» dos contornos | 1946 | alta |

**Qué dibuja el código**: en 1911 y 1936, solo la marca «Manicomio», con sus límites R9 en
`specs/reglas/limites-1911.json` y `limites-1936.json`. En 1946 dibuja la envolvente de techo plano de los dos
contornos del plano de 1946 (16.960 m², 26 piezas convexas, sin patios ni la capilla curva), a 8 m. Los 8 m no
tienen fuente, y la envolvente junta el asilo viejo y el hospital nuevo. E06 dice que los militares salieron en
1910, pero el asilo estaba ahí desde 1892: no se resuelve.

## R13: ningún hito sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes del release `datos-2026-12-03-c49f7c1`, en
`main` (c49f7c1c) y en la rama. Hay once filas nuevas, ninguna fila existente cambia y ninguna manzana nueva se
retira antes de 1946. En `docs/manzanas-hitos.json` solo se agregan estas filas. El resto del archivo es el de
`main`, que viene de informes anteriores; se dejó así para no mezclar en este PR una regeneración entera. Las
`retiradas` de cada época vienen de los datos publicados, así que las cuatro de 1946 aparecerán al regenerar los
datos.

| Época | Hito | Manzana | Recinto en la manzana | Ocupación | Clase / decisión |
|---|---|---|---|---|---|
| 1889, 1911, 1936 | casa-beneficencia | `U1772-0069` | 94 % | 17 % | chico / conservar |
| 1911, 1936, 1946 | asilo-huerfanos | `U1843-0022-A0` | 79 % | 22 % | chico / conservar |
| 1946 | asilo-mendigos-cotiza | `M5-0685-A0` | 9 % | 100 % | grande / **retirar** |
| 1946 | asilo-mendigos-cotiza | `M5-0664-A0` | 5 % | 27 % | grande / **retirar** |
| 1946 | hospital-psiquiatrico | `M5-0192-A0` | 80 % | 81 % | grande / **retirar** |
| 1946 | hospital-psiquiatrico | `M5-0285-A0` | 1 % | 61 % | grande / **retirar** |

Cruces por época, `main` → rama: 1772 16 → 16, 1843 19 → 19, 1889 28 → 29, 1911 49 → 51, 1936 73 → 75, 1946
107 → 112. Manzanas con decisión «retirar»: 70 → 74 en 1946; iguales en las demás épocas.

En la primera versión, el Asilo de Huérfanos tenía el frente en y 4662 y quedaba a caballo: 43 % en
`U1843-0022-A0`, 7,5 % en `M4-0036-A3` (318 m², que retiraba) y la mitad fuera de toda manzana. El borde de la
calle se volvió a leer sobre un recorte ampliado del plano de 1936. El núcleo bajó 10 m y quedó chico dentro de
`U1843-0022-A0`.
