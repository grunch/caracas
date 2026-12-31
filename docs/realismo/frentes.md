# Frentes y excepciones del ensayo urbano

Para comprobar una fachada, comparar la vida de la parcela con el año de la visita antes de interpretar el contador. La suma de frentes cercanos no equivale a un censo de casas. Una manzana puede tener varios tramos para un mismo lote.

| Soporte | Responsable | Tratamiento |
|---|---|---|
| Casas de la ciudad y esquinas | `src/graficos/frentes.js` y `src/graficos/carpinteria.js` | Conservar las celdas, la vida efectiva de la casa y el revestimiento del piloto. No repetir vanos al reunir un tramo cortado por el techo |
| Muros interiores de patios | Marca de uso de la parcela | Conservar su clasificación y evitar extrapolar el frente comercial de la calle |
| Sedes con vanos parametrizados | Material del hito | Oscurecer jambas y dintel solo en el ensayo, con el espesor filtrado por el tamaño proyectado |
| Arcos y barandales | Coordenadas del modelo | Respetar la tracería del arco. Excluir los barandales con coordenada vertical negativa |
| La Torre y El Silencio | Geometría propia | Conservar sus fases y piezas específicas. Evitar asignarles la carpintería genérica de una casa sustituida |
| Resto de los hitos | Material propio | Mantener la base cuando falta una superficie compatible |

La [biblioteca de superficies](superficies.md) explica los acabados. Para repetir la inspección de La Torre, situarse a pie en x 51,866 m, z −36,866 m, giro −0,96185 rad, en color. Recorrer los seis años, comprobar los frentes cercanos y regresar desde el valle. El recuento no acredita la fidelidad de cada edificio ni sustituye la inspección de El Silencio.
