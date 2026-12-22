# La Torre en el piloto gráfico · G02.1 (#844)

La manzana U1772-0095 queda frente a la Catedral. El plano de 1772 acredita la manzana. Las divisiones internas, los patios y los vanos son reconstrucciones del generador. Las fuentes y los límites de atribución se detallan en [referencias visuales](referencias-visuales.md) y [la esquina de La Torre](esquina-la-torre.md).

## Comprobación con los datos publicados

Con las casas de #974 la manzana conserva las 9 de 1772; el SHA-256 cambia al publicar los datos.

Desde la raíz, con los datos instalados, `node tools/torre-trazado.mjs` imprime un JSON con la traza en metros, las reservas, los frentes por semilla y los centros y radios inscritos de los patios. El paquete `public/datos/ciudad-centro.pak` medido tiene SHA-256 `efb339b2713c2582cd64bb2ddbe3954798b5be007381b3c9ef735a425ee3ecca`. El recuento toma las casas cuyo centro cae dentro del polígono después de aplicar `suprimirTechos`. El visor y la auditoría leen los frentes de los mismos triángulos de las baldosas. Una casa de esquina puede aportar dos frentes.

| Año | Casas genéricas | Patios | Oeste | Norte | Este | Sur | Total de frentes | Reserva vigente |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1772 | 9 | 9 | 4 | 3 | 3 | 2 | 12 | Ninguna |
| 1936 | 8 | 8 | 3 | 3 | 3 | 2 | 11 | Hotel Madrid |

Hay dos casas de dos pisos en ambos cortes, en las esquinas noroeste (semilla 56322) y sureste (10893). La casa suroeste (26320) aporta un frente oeste en 1772. La supresión por hitos la retira desde 1911. Se reserva el chaflán de la casa Escofet en 1911 y la esquina curva del Hotel Madrid desde 1936. Sus plantas de 18 por 14 m son estimaciones de [los modelos propios](../src/hitos/datos/la-torre.js). El hueco que deja la casa genérica puede ser mayor que la planta del hito. Se conserva libre sin prolongar fachadas.

## Límites para las capas visuales

- `trazarTorre` transforma el polígono y el [retiro](../src/manzanas/retiro-1772-piloto.json) a metros respecto a la plaza. Recorre la manzana desde la esquina suroeste hacia el norte. Cada normal apunta del muro hacia la calle. El retiro de 1,2 m completa las 10 varas de calle de 1772 ([fuente](casas-1772.md)).
- `frentesTorre` limita el detalle a los intervalos de época `[1,2)` y `[5,6)`. Solo admite muros exteriores de viviendas. Conserva la altura, la posición, la semilla y el ancla. Rechaza los tramos que invaden una reserva vigente. Las medianeras, los patios y los hitos quedan fuera.
- Mantener libres los accesos que determina el reparto de vanos del visor. El paquete carece de un inventario histórico de puertas. Los patios proceden de las alas `ALA.PATIO` y su radio geométrico requiere margen para aleros.
- `public/datos/calles-1772.json` y `public/datos/calles-1936.json` fijan un núcleo inferido de 4 m de calzada, 2 m a cada lado del eje. Conservar ese espacio libre de objetos. El trazado tampoco documenta anchos históricos de aceras ni ubicaciones exactas de vegetación.

Las pruebas de `npx vitest run tests/unit/torre-trazado.test.js` verifican las normales, el retiro, los intervalos y la exclusión de muros interiores y reservas.
