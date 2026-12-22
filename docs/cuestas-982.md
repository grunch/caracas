# Apoyo de las cubiertas en ladera

El alero bajo de un ala arranca a unos 2,3 m (#982). Al superar 1,3 m de subida respecto al centro de la casa, cada vertical acompaña el excedente de terreno. Se deja así un metro de margen bajo el alero en ese punto. El lado bajo conserva su altura y el pie sigue bajando hasta el terreno. Elevar el conjunto hasta la cota máxima dejaba puertas en el aire y, en el caso más pronunciado, elevaba la casa casi 49 m.

El ajuste es continuo y puede inclinar un faldón. Los vértices de muros, tejados, detalles y sombras usan la misma regla. Las normales siguen siendo las de la cubierta original. No se añade una lectura del mapa en CPU, una espera al arranque o un atributo por vértice.

## Medida por época

Ejecutar `node tools/cuestas.mjs` con el paquete completo de datos-2026-12-22-54310c0. Con relieve ×1,3, se compara el centro con las esquinas de las alas interiores del marco, tipos 3 a 8, de casas vivas tras la supresión por hitos. Las columnas cuentan casas, una vez por época. Una misma casa puede figurar varios años. El resultado no es comparable con el recuento por nacimiento del paquete del día anterior.

| Año | Casas | Antes >2,3 m | Antes >3,5 m | Después >2,3 m | Después >3,5 m |
|---|---:|---:|---:|---:|---:|
| 1772 | 2402 | 34 | 13 | 0 | 0 |
| 1843 | 3383 | 173 | 82 | 0 | 0 |
| 1889 | 3925 | 259 | 112 | 0 | 0 |
| 1911 | 4616 | 415 | 180 | 0 | 0 |
| 1936 | 11608 | 1595 | 742 | 0 | 0 |
| 1946 | 14216 | 1766 | 795 | 0 | 0 |

Es una medida de las esquinas del marco, anterior al recorte de los faldones. El terreno dibujado interpola una malla más gruesa y usa terrazas junto a algunos hitos. La cuenta no prueba la visibilidad de todos los píxeles. En la cámara original de 1772 ya no aparece el mismo par de triángulos con el paquete actual. La comparación más clara está en 1936 en (−743, 215), a 84 m, giro 0,4 e inclinación 0,8.

## Reglas del mapa

R1–R7 y R9–R11 mantienen las entradas y salidas en planta. Las coordenadas horizontales, el número y la vida de las casas, los caminos y la red de agua son los mismos en cada época. R8 conserva los patios sobre el relieve. R12 se compara arriba y con seis pares de capturas. R13 usa las mismas plantas y supresiones. No se ejecutó una auditoría general R1–R13, el script de F1 de specs/13 aún no existe. El cambio solo afecta la altura en el shader y no requiere publicar datos.
