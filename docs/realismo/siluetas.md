# Figuras del paseo de 1911

Estudio original del proyecto bajo la licencia del [repositorio](../../LICENSE).
Se interpretan prendas amplias, tocados y siluetas de la [lámina B](referencias.md).
Las caras, tallas, costuras y piezas de vestir se diseñaron para estudiar movimiento.
No identifican a una persona ni documentan un uniforme. Ninguna foto se incluye en la malla.

El generador [siluetas.js](../../src/graficos/personas/siluetas.js) construye secciones
elípticas con dos influencias por vértice. En reposo, Y apunta arriba, +Z al frente y
el origen queda en el suelo entre los zapatos. La pelvis parte a 0,87 m, la rodilla a
0,45 m y el tobillo a 0,09 m. La suela va de −0,075 a 0,179 m en Z. Los brazos cuelgan
a ambos lados del cuerpo. Los rasgos faciales son volúmenes simplificados. En Alto cada mano distingue los cinco dedos, solidarios al antebrazo.
La altura con sombrero es de 1,773 m antes de escalar el actor.

Para regenerar en memoria con las dependencias instaladas, ejecutar desde la raíz.

~~~sh
node --input-type=module <<'JS'
import { silueta } from './src/graficos/personas/siluetas.js'
for (const alto of [false,true]) for (const falda of [false,true]) {
  const g = silueta(falda, alto)
  const bytes = [...Object.values(g.attributes), g.index].reduce((s, a) => s + a.array.byteLength, 0)
  console.log({ falda, alto, triangulos: g.index.count / 3, bytes })
  g.dispose()
}
JS
npx vitest run tests/unit/personas
~~~

| Variante | Medio, triángulos | Bytes | Alto, triángulos | Bytes |
|---|---:|---:|---:|---:|
| Saco y pantalón | 2112 | 51592 | 4584 | 110594 |
| Falda | 2178 | 53283 | 4808 | 115998 |

Los bytes son arreglos de vértices e índices en memoria. Faltan el programa,
las matrices de animación, la gestión del motor y las copias del controlador.

## Límites de la figura y apoyo

Los trece huesos son pelvis, pecho, cabeza y cinco por lado. Cada pierna enlaza muslo,
pantorrilla y zapato. El brazo y antebrazo comparten el codo a 1,077 m. Los dedos se
mueven en bloque con el antebrazo. Solo Alto separa las cuatro puntas del pulgar.
Los vértices del ruedo reciben la transformación de las pantorrillas. La cintura
sigue la pelvis. Los centros de las suelas quedan a ±9 cm del eje del cuerpo.

Como contrato para la animación, el paso normalizado está entre −1 y 1. Los pies
avanzan hasta 29 cm a cada lado de la posición de reposo. En la marcha recta la
pelvis gira hasta 0,135 rad y el pecho hasta 0,16 rad en sentido contrario. Durante
la vuelta la figura rota también como conjunto. El asiento interpola de 0 a 1 y
deja la pelvis 9 cm por encima del asiento antes de aplicar la escala. Con el banco
de 45 cm se debe compensar la talla para mantener las suelas en el piso. Son
decisiones de animación. No se modelan los límites fisiológicos de cada articulación.

![Dos siluetas de frente, de lado y por detrás, de pie y en el banco, en Medio y Alto](../capturas/v04/figuras.png)

La lámina viene del ensayo conjunto con prendas, banco, ciclos e instancias de la
plaza de 1911. Permite revisar la forma que produce este generador en los otros
módulos de la fase. La incorporación de la malla por sí sola no cambia el visor.

## Comparación aislada

Con Vite en un puerto libre, ejecutar para cada variante
`node tests/e2e/figuras.mjs http://localhost:5497 siluetas salida.png`.
La opción `simples` dibuja las figuras del visor y `siluetas` muestra la geometría
sin vestuario coloreado. La cámara ortográfica, la luz y las tallas son fijas.

La etapa `vestuario` usa las mismas mallas y añade tres canales lineales de color
y una rugosidad por vértice (16 bytes adicionales). Piel, pelo, saco y prenda
inferior reciben su paleta por semilla. Cada zona tiene sus propios vértices,
sin muestreo entre prendas ni descarga de imágenes. Los tonos y las canas
son variaciones gráficas del piloto, sin atribución de edad u oficio.

El estudio sentado de arriba pertenece al prototipo inicial. Durante la revisión
del ciclo se recortaron las perneras ocultas por la falda y se amplió el ruedo.
Los recuentos de esta revisión y las vistas de [marcha](../capturas/v04/paso.png)
y [asiento](../capturas/v04/asiento.png) corresponden al ajuste.
