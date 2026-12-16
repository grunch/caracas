# Palo Grande, Bella Vista y Blandín

Seguimiento del [#273](https://github.com/grunch/caracas/issues/273). Coordenadas del mosaico base en píxeles, a 0,5 m por píxel. Las fichas anteriores de [rieles](rieles-evidencia.md) y [estaciones](estaciones-integracion.md) documentan los servicios y los edificios de Caño Amarillo y Santa Rosa.

| Corte | Evidencia y confianza | Decisión |
| --- | --- | --- |
| 1772 y 1843 | Anteriores a las aperturas | Sin vías ni patio |
| 1889 | Mestre no cubre Palo Grande. La primera apertura del Gran Ferrocarril fue en 1890 | Se conserva la traza en obras fuera del patio. No hay servicio ni estación en Palo Grande |
| 1911 | [Razetti, Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j), No Known Copyright. Confianza media en las huellas, baja en la función | Tres rectángulos de relleno ≥ 75 % medidos en el dossier. Los contornos usan el grosor gráfico del lecho. No se atribuye una nave al taller por tamaño |
| 1936 | [DCN, hoja 7](https://archive.org/details/WCWdb_18053), licencia sin determinar. Se distinguen el haz, el círculo y el trazo ajedrezado | Se sigue la vía de paso al sur de las naves. El círculo en (4846, 8666) tiene radio gráfico de 11 px. El inventario de 1891 no prueba su posición en 1911 |
| 1946 | [DCN, fotos de 1946](https://archive.org/details/WCWdb_18051), licencia sin determinar. Se distingue el patio, no cada aparato | Se conserva la geometría de 1936 como hipótesis, incluida la placa. Falta confirmar su permanencia |

## Lectura del DCN

- El tren de Valencia llegaba visualmente a una nave y a la placa. La vía pasante ahora conecta El Calvario con el extremo occidental por el sur del cuerpo de (4750, 8690). Los accesos a la placa terminan en su borde. Del patio al marco hay 2.814 m, por el Antiguo Matadero, La Quebradita y Bella Vista. Antímano queda fuera. Se siguió el contraste del trazo en perfiles transversales y se simplificaron los vértices contra la hoja.
- En (3315, 9321) la vía cruza el trazo azul y hay dos signos laterales abiertos. Se dibujan sus bordes en planta. El plano no da luz, material ni alzado. Los cruces en (3059, 9638) y (1515, 11217) se mantienen a ras del suelo. La coincidencia de los ejes de calles con el riel en (3989, 9038) también puede corresponder a una calle paralela. No se infieren barreras.
- La vía de La Guaira sigue el trazo junto a la quebrada de Blandín. Desde Catia hay 5.126 m de vía continua desde el empalme con el patio y otros 1.029 m hacia la flecha de La Guaira. No se completa el vacío del dibujo ni se identifica como túnel. Los giros se leyeron con vértices sobre el signo. Ajustando un círculo por mínimos cuadrados a diez vértices consecutivos desde (2965, 2692) y (3130, 1828) resultan radios gráficos de unos 41 y 57 m, con residuos radiales máximos de 1,3 y 2,7 m. No son radios de ingeniería.

## Solapes y reproducción

Para el [release de datos](https://github.com/grunch/caracas/releases/tag/datos-2026-12-09-5a40727) se muestreó el lecho de 2,5 m cada 0,5 m en el campo de distancia firmado de las manzanas modernas. Los canales de 1936 y 1946 dan en cada corte 173 m² dentro de manzanas en el patio, 41 m² en Bella Vista y 974 m² en toda la línea de Catia. La resolución del campo es 2 m. Son estimaciones, no áreas de casas. La capa transitable no retira manzanas. Falta el cotejo vectorial con los informes de retiro locales.

Con los originales, regenerar con el flujo de datos del proyecto y repetir las comprobaciones.

```sh
node tools/trenes-rutas.mjs --comprobar
python tools/geo/ferrocarriles_manzanas.py palo-grande-1911 palo-grande-1936 bella-vista-1936 catia-1936
npm run datos
```

Sobre los árboles ya publicados, el filtro de vías despejó otras nueve copas en 1911 y veinte en cada uno de los cortes de 1936 y 1946. No reemplaza la regeneración desde los originales porque no puede recuperar árboles ya retirados. No se incluyen imágenes de archivo ni datos binarios.

Siguen pendientes la identificación y los alzados del edificio de pasajeros, talleres y andenes de Palo Grande, los andenes de los otros patios, el plano interior del Central de 1911 y la comprobación de cruces y puentes del resto de las líneas. Se mantienen los límites R9.

## La terminal y el túnel

El informe de Schiricke y Müller al MOP, fechado el 15 de mayo de 1891, distingue la terminal compartida de Caracas y el primer paradero de Palo Grande. La transcripción digital cotejada distingue la taquilla común, el agua del primer paradero y los 240 m atribuidos al túnel. Un relato de viaje de 1913 describe el paso al salir de la terminal y publica 285 m. La diferencia afecta a la distancia que se podría interpolar bajo El Calvario. Se conservan las dos cifras en la ficha de Caño Amarillo. Las bocas siguen sin posición comprobada. [Informe de 1891, pp. 268–272](https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda). [Bulletin of the Pan American Union, septiembre de 1913, pp. 391–392](https://upload.wikimedia.org/wikipedia/commons/d/d2/Bulletin_of_the_Pan_American_Union_1913-09-_Vol_37_Iss_3_%28IA_sim_bulletin-of-the-pan-american-union_1913-09_37_3%29.pdf#page=85).
