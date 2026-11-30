# El Teatro Caracas: de marca sin volumen a hito (#256, límite R9 del #444)

El [PR #444](https://github.com/grunch/caracas/pull/444) registró el límite R9 «hito pendiente» de
`teatro-caracas` y dijo qué faltaba para cerrarlo: «el exterior (pisos y vanos) y elegir, con criterio escrito,
entre las tres medidas del solar, que no coinciden». Las dos cosas se cierran acá, y el límite se retira de
`specs/reglas/limites-1889.json` y `-1911.json`.

`docs/teatros-integracion.md` decía: «**El Teatro Caracas (1854-1919) no se dibuja**: de su exterior solo se halló
que era "modesto y vistoso"». Eso era cierto de las fuentes que ese dossier leyó (Tacconi, Azparren, Landaeta por
un blog). Faltaba una: **el artículo académico de José María Salvador González en RELEA 29 (2009)**, que transcribe
literalmente la reseña de Mariano de Briceño del **Diario de Avisos y Semanario de las Provincias del 25-10-1854**,
tres días después de la inauguración. Esa reseña **da el alzado con medidas**.

## La cita que cambia el caso

> Se compone su fachada de un cuerpo de **23 piés** medidos horizontalmente y de **30** en direccion vertical,
> cerrando el frente **dos azoteas con cornizas y barandas de hierro** á una altura desde el pavimento de
> **18 y medio piés**, y corridas como á **8 piés** de distancia hacia adentro de la línea del frente de la calle:
> el espacio descubierto en este frente por la proyeccion vertical de las azoteas hacia tierra, presenta **dos
> pretiles con balaustradas de hierro**. Dan luz á cada extremo lateral del corredor de entrada, **dos ventanillas
> ovaladas** por la parte superior y cerradas con hojas de madera.

«Teatro de Caracas», DASP, 25-10-1854, p. 2, 1.ª-2.ª col., en Salvador González, *Edificios teatrales en Venezuela
durante el gobierno de los hermanos Monagas*, RELEA 29 (2009), pp. 94-95. El PDF de `eprints.ucm.es` está caído;
se lee en [Wayback Machine](http://web.archive.org/web/20181103173123/http://eprints.ucm.es/15888/1/JMSG_Edificios_teatrales_Monagas_RELEA_29.pdf).
**Las cifras se comprobaron contra las páginas 94 y 95 renderizadas, no solo contra el OCR.**

En pies ingleses —la unidad en que el mismo artículo mide el solar, «83 pies ingleses de frente y 116 de fondo»—:

| Lo que dice | Pies | Metros |
|---|---|---|
| Ancho del cuerpo central de la fachada | 23 | **7,01** |
| Alto del cuerpo central | 30 | **9,14** |
| Alto de las dos azoteas que cierran el frente | 18,5 | **5,64** |
| Retranqueo de las azoteas respecto de la línea de la calle | 8 | **2,44** |
| Frente del solar | 83 | **25,30** |
| Fondo del solar | 116 | **35,36** |

## Ficha de evidencias por etapa

Lo anterior a 1889 ya está en [`teatros-integracion.md`](teatros-integracion.md); acá va lo nuevo y lo que el
modelo usa.

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 27-4-1853 | Contrato con el arquitecto-ingeniero inglés Hugh Wilson y el carpintero alemán N. B. P. Ulstrup; solar de 83 × 116 pies ingleses en la calle de Margarita, entre Veroes e Ibarras | Salvador González (2009), pp. 88-89, citando el DASP | alta: prensa de época citada | **la huella: el solar es el recinto** |
| 22-10-1854 | Inaugurado con *Hernani* | Azparren; Salvador González | alta | no hay época del mapa entre 1843 y 1889 |
| 25-10-1854 | **La descripción del alzado** (la cita de arriba), más el interior: platea en forma de lira de 54 × 44 pies, balcón con dos órdenes de sofás y una tercera hilera, 26 palcos, galería semicircular sobre doce columnitas de hierro, escenario de 48 × 21 pies, telón de boca de 30 pies; techo de la sala «de hierro circular» con 20 radios y planchas acanaladas sobre 16 pilastras de mampostería; «el recinto del teatro no ocupa toda el área del solar, al estar circundado aquél por **dos callejones laterales descubiertos** para desahogo del auditorio, unidos por la parte posterior» | Briceño, DASP, 25-10-1854, en Salvador González (2009), pp. 94-96 | **alta: prensa de época, transcrita literalmente en un trabajo con aparato crítico** | **de aquí sale todo el volumen** |
| — | «No es uno de esos magníficos de Europa […]: es un edificio modesto y vistoso en su exterior» | Ídem, p. 94 | alta | la frase que el dossier anterior tenía como única noticia del exterior |
| 25-9-1857 | Se derrumba el techo de hierro sobre la platea, las galerías y los sofás | Salvador González (2009), p. 103, citando el DASP del 26-9-1857 | alta | **duda abierta**: no se halló cómo quedó el techo repuesto |
| 1884 / 1886 | «Reformado en su totalidad»; Peñín da 1884, un blog la reapertura el 14-3-1886; Landaeta menciona «últimas reformas de Juan Hurtado Manrique» | Peñín; Venezuela de Antaño (blog con bibliografía, sin nota al pie en este punto); Landaeta vía Ciudad Escrita | **baja-media**: ninguna dice qué cambió | **la duda mayor del hito** |
| 1889 | 35 «Teatro Caracas»: recuadro rosado de unos 31 × 34 m en la acera norte de la Este 1 | Plano de Mestre calzado (lectura propia) | alta para el recuadro | **no se usa para la planta**: es mayor que el solar escrito |
| 1911 | «Teatro Caracas — E. 1 — Veroes á Ibarra»: recuadro rojo de unos 22 × 31 m | Plano de Razetti calzado (lectura propia) | alta para el recuadro | **de aquí sale la planta del edificio** |
| 1-4-1919 | Incendio en la función de la tarde: «sólo quedaban las paredes calcinadas» | El Universal vía Sigillo; Cortina vía Yerena; Azparren (2020) | alta para la fecha | el hito muere en la época de 1936 |
| 1936 | Sin recuadro ni rótulo | Plano DCN de 1936 | alta | sin hito y sin marca |

### Contradicciones y dudas que siguen abiertas

- **La descripción es de 1854 y el hito vive en 1889 y 1911.** En medio hay un derrumbe de techo (1857) y una
  reforma «en su totalidad» hacia 1884 o 1886. **Ninguna fuente dice qué cambió**, y no se halló ninguna
  descripción posterior. Lo que se dibuja es el estado de 1854. Es la razón por la que este hito podría no
  entrar: la decisión es del responsable, y el límite R9 con su `cierre` actualizado es la alternativa.
- **Las unidades.** Las cotas de la fachada van en «piés» a secas; el solar, en «pies ingleses». Se toman todas
  como pies ingleses. Con pies castellanos (0,2786 m) el cuerpo central mediría 8,36 m y no 9,14.
- **La altura de la sala no está escrita.** Se le da la del cuerpo central de la fachada (9,14 m), la cota más
  alta documentada, más un techo de 3,4 m por la «estructura de hierro circular». Los cuatro niveles de público
  caben justos; no se modelan.
- **Ninguna imagen con licencia.** El propio Salvador González escribe en 2009 «a falta de otros documentos
  visuales y escritos sobre ese desaparecido Teatro de Caracas». Circula un grabado rotulado «Teatro de Caracas
  1877» en un blog, sin autor ni licencia, que ninguna fuente independiente identifica: **no se usa y no se sube**.
- **Aforo**: 1.200 (Briceño, Peñín, Azparren) o 1.500 (cuadro de Tacconi). No afecta al modelo.
- **Cuidado con Tacconi**: dentro de la ficha del teatro de 1854 inserta un párrafo sobre «el nuevo Teatro
  Caracas» de 1932, art déco, de Amadeo Quelart, «con capacidad de 1.200 puestos distribuidos en **dos
  niveles**». Ese «dos niveles» **no es** el edificio de 1854 y no se usa.

## Huella, lugar y reserva

Lectura propia sobre los planos calzados del repositorio
([`teatro-caracas-georreferencia.json`](teatro-caracas-georreferencia.json)). **Las tres medidas no coinciden**, y
este es el criterio escrito que pedía el límite del #444:

| Medida | Qué da | Qué se hace con ella |
|---|---|---|
| Solar escrito (1853) | 25,3 × 35,4 m = 894 m² | **el recinto** (`suprime`, `sinArboles`): es dato escrito, no lectura |
| Recuadro de Razetti, 1911 | 22 × 31 m | **el edificio** (`planta`): cabe dentro del solar dejando 1,65 m a cada lado y 4,4 m al fondo, que son los «dos callejones laterales descubiertos […] unidos por la parte posterior» de la reseña |
| Recuadro de Mestre, 1889 | 31 × 34 m | **no se usa**: es mayor que el solar escrito, y el calce de 1889 cierra con p90 de 12,9 m, del orden de la diferencia |

El recinto se apoya a 0,5 m de la línea de fachada sur de la manzana del mapa `U1772-0096` (la de la calle
Este 1), centrado donde los dos planos ponen el teatro: su centro queda en (9278,7 · 6471,7), **a 1,0 m del centro
leído en 1889 y a 4,9 m del leído en 1911**, y a 1,0 m del punto que la marca tenía desde #256. La fachada mira al
sur, a la Este 1, como dicen las dos leyendas y el retranqueo «hacia adentro de la línea del frente de la calle».

### R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs`, que relee los informes de retiro **sin regenerar los datos**.
El teatro añade **dos filas** a `docs/manzanas-hitos.json`, una por época, y no cambia ninguna otra:

| Época | Manzana | Área manzana | Área huella | Área recinto | Manzana bajo el recinto | Recinto en la manzana | Manzanas del hito | Clase | Decisión |
|---|---|---|---|---|---|---|---|---|---|
| 1889 | `U1772-0096` | 15.911 m² | 671 m² | 894 m² | 5,6 % | 100 % | 1 | chico | **conservar** |
| 1911 | `U1772-0096` | 15.911 m² | 671 m² | 894 m² | 5,6 % | 100 % | 1 | chico | **conservar** |

Es el caso que la regla del responsable resuelve con «si es un edificio pequeño puedes agregarlo dentro de la
manzana»: la manzana se conserva y el teatro va dentro, con su recinto entero adentro de ella y sin casas ni
árboles encima.

### El hito muere: `conservaLoQueLoSobrevive`

El teatro ardió en 1919 y el plano de 1936 ya no lo dibuja, así que el hito muere en la época de 1936. La vida de
un techo es un solo tramo `[nace, muere)`: al quitarle a una casa las épocas del hito, la casa se queda con el
tramo de antes y **no vuelve nunca**. Por eso el hito lleva `conservaLoQueLoSobrevive: true` (`src/hitos/suprimir.js`),
que deja en pie lo que seguiría vivo después de él, igual que el Mercado de San Pablo (#364). Hay un test que lo
comprueba.

## Qué no se dibuja

El interior entero (platea en lira, sofás, 26 palcos, galería sobre doce columnitas, escenario y telón), las
balaustradas y barandas de hierro (van como pretiles macizos), el aparato de gas del alumbrado y los retretes de
los callejones. El color es la cal de los demás hitos: de qué color era el teatro no lo dice ninguna fuente.
