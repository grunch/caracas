# El Teatro Ayacucho, el teatro-cine de Chataing frente al Capitolio (#374)

Tarea T82.TA del plan, para el [issue #374](https://github.com/grunch/caracas/issues/374). En `main` no existía
nada suyo: el único «Ayacucho» del repo es el puente del Guaire (#272), y #256 trata los teatros Caracas,
Nacional y Principal, no este.

## Actualización de la representación

El [estudio de Sur 4](cine-continental.md) de #660 añade un modelo hipotético en
1936 y 1946. Conserva la incertidumbre de ubicación de #374. El resto de este
documento registra el estado anterior a esa reconstrucción.

## Alcance original de #374

**No se instala modelo 3D.** El issue lo pide en 1936 y 1946, y el teatro existía (se inauguró en 1925 y sigue
en pie), pero **ningún plano del catálogo dibuja su huella** y **no hay estudio en el repo hermano
`grunch/miraflores`**. Las reglas del repo («no dibujar lo que no tenga fuente»; «si no hay estudio con
fuentes, no instales modelo: documenta qué falta») mandan parar aquí. Lo que sí entra:

- una **marca** «Teatro Ayacucho» en 1936 y 1946, sobre el frente oeste de la Avenida Sur 4, entre La Bolsa y
  Padre Sierra;
- su **ficha** por época, con la fachada descrita por la fuente, el aforo en discordia y lo que no se sabe;
- este documento y [`teatro-ayacucho-georreferencia.json`](teatro-ayacucho-georreferencia.json), que dejan
  escrito exactamente qué falta para modelarlo y dónde se buscó.

Esto **contradice en parte el triaje** del índice #397, que lo dio por «modelable, esfuerzo chico» contando
con que la fachada estaba «documentada». Lo está en palabras («gran arco», «cuatro columnas», «una
escalinata»), pero no hay ni una medida en metros ni una planta a escala, y sin huella no hay dónde apoyarla.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Fundación Arquitectura y Ciudad, «1925• Inauguración del Teatro Ayacucho» (entrada del 5-5-2014; la URL dice 1926 y el título, 1925): <https://fundaayc.com/2014/05/05/1926-inauguracion-del-teatro-ayacucho/> | «El día 19 de diciembre se inaugura, en el Boulevard Oeste del Capitolio, el Teatro Ayacucho,» «propiedad de V. Vallenilla Lecuna y diseñado por Alejandro Chataing.» «Fue el primer teatro-cine de América del Sur y el segundo cine de Venezuela después del Rialto (1917).» «Tenía patio y balcón, con capacidad para 1600 espectadores, lujosos candelabros y un hermoso piso de granito verde.» | **No da dirección exacta, ni fachada, ni pisos, ni altura, ni materiales exteriores, ni fecha de construcción.** El año se contradice entre el título (1925) y la URL (1926). La imagen que publica no declara autor, fecha ni licencia |
| Guía de arquitectura y paisaje de Caracas («Caracas del valle al mar», I. González Viso, F. Vegas, M. I. Peña), ficha «16. Teatro Ayacucho, 1925»: <https://guiaccs.com/obras/teatro-ayacucho/> | Dirección: «F8 Avenida Sur 4, de La Bolsa a Padre Sierra, Parroquia Catedral, Municipio Libertador». «Fue edificado sobre bases coloniales, en una parcela alargada, frente al Congreso Nacional, en pleno casco colonial.» Autor: «Ingeniero Alejandro Chataing»; «se convirtió, tras su inauguración en 1925,». Fachada: «Su fachada evidencia una composición simétrica y referencias al academicismo francés.» «Destaca un gran arco apoyado sobre dos cuerpos sobresalientes que enmarcan el acceso principal,» «que se ve magnificado por cuatro columnas y una escalinata que conducía al hall de acceso.» Aforo: «contaba con un aforo para mil 300 espectadores, entre platea, balcón y gradería». Hoy: «este Monumento Histórico Nacional, reconvertido en centro comercial con múltiples salas de cine,» «ha sido despojado de muchos de sus valores arquitectónicos,» «producto de una desafortunada intervención realizada en los noventa.» | **Ni una medida en metros**, ni número de pisos, ni altura, ni materiales. El «Teatro-Ayacucho_planta.png» que ofrece para descargar no trae escala ni licencia declarada: **no se usó**. La reconversión se fecha solo como «los noventa» |
| Plano DCN de 1936 (mosaico base, `fuentes/derivados/1936/mosaico.tif` y `mosaico-costura.tif`) | Las dos esquinas del tramo están rotuladas y verificadas en `tools/geo/esquinas/1936-esquinas.json`: Padre Sierra (8581,6 · 6865,4) y La Bolsa (8518,0 · 7127,0) | **La manzana sale lisa**: color de edificado sin ninguna línea de parcela ni de patio, mirada a 4 aumentos en la ventana x 8380–8560, y 6850–7150. El plano no rotula el teatro |
| Derivado del plano de 1946 (`fuentes/derivados/1946/plano.jpg`) | — | 2325 × 1850 para el marco de 18.600 × 14.800: **4 m por píxel**, no se lee una parcela |
| Plano de Sosa de 1935, «Caracas monumental» | — | **No se usó**: su ficha lo declara `tipo: vista`, `muestra_interior_manzanas: "no"` y dominio público dudoso, y la cautela del índice #397 avisa de que su fecha es insegura |
| `fuentes/datos/osm-hoy` (© colaboradores de OpenStreetMap, ODbL 1.0) | — | El volcado del repo trae solo calles, vías férreas y agua: **no trae edificios**, así que tampoco da la huella de hoy |
| `grunch/miraflores` | — | **No hay estudio** del Teatro Ayacucho (lo único «Ayacucho» es el puente del Guaire) |

Las dos páginas se leyeron enteras y las frases entre comillas se cotejaron contra su texto.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1911 | Nada: el teatro no existe | Planos de 1772, 1843, 1889, 1897, 1906 y 1911 | alta | nada |
| ¿…–1925? | Proyecto y obra de Alejandro Chataing, por encargo de V. Vallenilla Lecuna. **La fecha de inicio no aparece** | FAC (2014) y guiaccs | media | — |
| 19-12-1925 | «El día 19 de diciembre se inaugura, en el Boulevard Oeste del Capitolio, el Teatro Ayacucho» | FAC (2014), con el año en el título; guiaccs titula «Teatro Ayacucho, 1925» | media (la URL de la FAC dice 1926: queda la duda) | la marca nace en 1936, la primera época del mapa posterior |
| 1929 | «Para 1929, los cines se habían multiplicado, alcanzando la decena y el Ayacucho alimentaba la vida social de la capital» | guiaccs | media | — |
| 1936 (marzo) | El plano DCN dibuja la manzana edificada, sin parcelas y sin rotular el teatro | Plano DCN de 1936 | alta (de la manzana; **no del edificio**) | **marca y ficha**, sin volumen |
| 1946 | El plano repite la manzana; a 4 m por píxel no se lee nada más | Plano DCN de 1946 | baja | **marca y ficha**, sin volumen |
| Años noventa | «Reconvertido en centro comercial con múltiples salas de cine», «despojado de muchos de sus valores arquitectónicos», «producto de una desafortunada intervención realizada en los noventa» | guiaccs | media (sin año exacto) | el «Hoy» de la ficha |

## Contradicciones que quedan abiertas

1. **Aforo: 1600 contra 1300.** La FAC dice «patio y balcón, con capacidad para 1600 espectadores»; guiaccs,
   «un aforo para mil 300 espectadores, entre platea, balcón y gradería». Ni siquiera parten las salas igual.
   Las dos cifras van en la ficha, ninguna se elige.
2. **Año: 1925 o 1926.** El título y el texto de la FAC dicen 1925 y guiaccs también; solo la URL de la FAC
   dice 1926 (y el triaje del índice #397 tomó 1926 de ahí). Se usa **1925**, con la discrepancia declarada.
   Para el mapa da igual: en las dos lecturas el teatro ya existe en marzo de 1936.
3. **Dirección.** La FAC solo dice «Boulevard Oeste del Capitolio»; guiaccs da «Avenida Sur 4, de La Bolsa a
   Padre Sierra». Son compatibles: ese tramo es la calle que corre por el lado oeste de la manzana del
   Capitolio, y las dos esquinas están rotuladas en el plano de 1936.

## Dónde va la marca y con cuánto error

- El tramo de Avenida Sur 4 entre Padre Sierra (8581,6 · 6865,4) y La Bolsa (8518,0 · 7127,0) mide **134,6 m**.
- El **frente oeste** (la acera de enfrente del Capitolio) es ese eje metido media calzada, 5,52 m, la misma
  media banda con que el hito del Capitolio arma su manzana: va de (8570,9 · 6862,8) a (8507,3 · 7124,4).
  Comprobación: el lado oeste de la manzana del Capitolio queda a 6,6 y 8 m de las dos esquinas, que es ese
  mismo inset.
- La marca va en el **medio de ese frente**, metida 12 m en la manzana para que el rótulo caiga sobre el solar
  y no sobre la calzada: **(8516 · 6988)**.
- **Error: hasta ±60 m a lo largo del frente.** La dirección dice la cuadra, no la parcela. Está dicho en el
  texto visible de la ficha y en las dudas de la marca. **No es una huella**: ninguna reserva, ningún volumen,
  ninguna manzana tocada.

## R13: los hitos y las manzanas

No aplica: este PR no agrega ningún hito ni ninguna reserva, así que no retira, conserva ni devuelve ninguna
manzana, y no hay nada que medir con `tools/hitos-manzanas-tabla.mjs`. Las casas genéricas y los árboles de la
manzana siguen exactamente como en `main`.

## Rendimiento

No cambia la geometría: ni un triángulo, ni una llamada de dibujo, ni un worker. Solo crecen los textos (una
marca y una ficha), que viajan en el JS de entrada.

## Qué haría falta para modelarlo

1. Una **planta acotada** o un levantamiento del teatro (o el `Teatro-Ayacucho_planta.png` de guiaccs con
   escala y licencia, que aquí no se usó).
2. Un **plano de parcelas o de seguros** de esa cuadra posterior a 1925. El Goad del catálogo es de 1897 y es
   el plano índice; su ficha dice que las hojas de detalle, con huellas y patios, no se hallaron en línea.
3. **Alturas**: ninguna fuente leída publica una sola medida en metros.
4. Una **vista de época con licencia**: la foto de la FAC no declara autor, fecha ni licencia, y una foto de
   hoy no prueba la fachada de 1925 (la intervención de los noventa la cambió, según guiaccs).
