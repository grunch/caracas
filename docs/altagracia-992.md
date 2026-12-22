# La franja al sur de Altagracia

La referencia es la separación con las Carmelitas, al sur del cuerpo de la iglesia. El modelo reutiliza los 8 m aproximados del recinto de 1772. La reserva afecta a las casas genéricas y deja la planta y el atrio intactos.

| Época y ficha del plano | Lectura y decisión | Distancia al eje antes → después | Saliente antes → después |
|---|---|---|---|
| [1772](../fuentes/mapas/1772-pares-agi-exato-mapa/ficha.json) | Se conserva el recinto de #968 | 4 → 4 m | +0,2 → +0,2 m |
| [1843](../fuentes/mapas/1843-commons-jesurun/ficha.json) | El rayado llega al recinto. No permite afirmar que haya un paso libre ni identificar una casa. Se mantiene el relleno que produzca el generador. | 8,7 → 8,7 m | −4,4 → −4,4 m |
| [1889](../fuentes/mapas/1889-bnf-mestre/ficha.json) | Empieza la reserva de la separación visible | 8,7 → 8,7 m | −4,4 → −4,4 m |
| [1911](../fuentes/mapas/1911-princeton-plano-de-caracas-razetti/ficha.json) | Se mantiene la separación | 8,7 → 8,7 m | −4,4 → −4,4 m |
| [1936](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json) | Se mantiene la separación | 8,7 → 8,7 m | −4,4 → −4,4 m |
| [Fotografías de 1946](../fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/ficha.json) | Se aprecia separación. La fecha de edición del plano es incierta. | 8,7 → 8,7 m | −4,4 → −4,4 m |

Medición con `node tools/alineacion-hitos.mjs --hito altagracia --json /tmp/frentes.json` y datos `datos-2026-12-22-54310c0`. Los 623 frentes conservan sus medidas. En las seis épocas la referencia lateral procede de la prolongación de la calle. El retiro de 4,4 m respecto de esa referencia no demuestra por sí solo un error en la posición de la fachada.

Las seis parejas de capturas ya coinciden con estos datos. El caso de una casa dentro de la franja se reproduce con entradas sintéticas para proteger las regeneraciones.
