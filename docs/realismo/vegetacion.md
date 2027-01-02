# Responsabilidad del arbolado y los muebles

El [inventario de vegetación](../vegetacion.md) recoge la procedencia de cada familia. Las reservas, la cronología y las posiciones siguen en sus generadores. Los claros del ensayo se limitan al material de copa de la Plaza Bolívar.

| Familia | Responsable de la silueta | Qué se conserva |
|---|---|---|
| Árboles de calle y patios | `src/arboles.js` | Exclusión de las reservas de hitos y cima donde se posan las guacamayas |
| Ramas y hojas próximas de árboles genéricos | `src/graficos/bosque-cerca.js` y `src/graficos/follaje.js` | Misma semilla, giro y cronología que el árbol. Ninguna siembra adicional |
| Palmeras y jardines de otros hitos | Modelo específico de cada hito | Silueta y época propias. No se reutiliza la copa de la plaza |
| Jardín de la Plaza Bolívar | `src/hitos/plaza-bolivar-modelo.js` | Troncos y grupos desde 1889. El mercado de 1772 y 1843 conserva su espacio |
| Ramillas de la Plaza Bolívar | `src/graficos/copa-plaza.js` | Un lote por zona con densidad según distancia. El núcleo pertenece al hito |
| Bancos y mesas | Hito y apoyos de la plaza | Elegir el asiento o el puesto ya existente. No replicar el objeto en la capa de personas |

Las copas precalculadas desde varias direcciones quedan fuera del ensayo. No hay una medición que justifique reservar memoria de textura adicional en la entrada al valle. La base ya ocupa 180,1 MB de texturas en la medición de la muestra, por encima del presupuesto de 175 MB. Repetir el paso a Bajo, el viaje al valle y el regreso al mercado antes de ampliar las familias.
