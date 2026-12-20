# Laboratorio de materiales

[T82.G01.2 · #833](https://github.com/grunch/caracas/issues/833) · [Selector](graficos.md) · [Biblioteca](graficos-materiales.md)

## Comparar superficies

Con los datos instalados y `npm run dev` en marcha, abre `/?laboratorio=1&graficos=experimental&semilla=1&camara=oblicua`. El laboratorio se carga por demanda. El botón de cierre o Esc devuelve la vista a la ciudad, sin reiniciarla. Al recargar con el mismo enlace se abre de nuevo.

1. Elige una cámara. Compara **Clásico** y **Experimental**. El encuadre, la geometría y la semilla se mantienen fijos.
2. En experimental, desmarca los tres tratamientos y actívalos uno por uno. **Luz** atenúa el hemisferio y añade sombras locales, **Tejas** varía los tonos por pieza y **Friso** aplica grano a los muros. El perfil mínimo omite las sombras.
3. Prueba otra semilla entera, de 0 a 4294967295. La cabecera indica la semilla efectiva, el perfil y la época seleccionada en el visor. Se puede forzar el perfil con `&pesado`, `&liviano` o `&minimo`.

## Alcance

La maqueta es una muestra sintética para comparar tratamientos de color, con una unidad por metro. El frente mide 8 m, el portón 1,6 m y el soporte 12 × 8 m. Las medidas se eligieron para el ensayo. El diseño de la fachada se inspira en la [vista de Caracas de 1812](../fuentes/imagenes/README.md#1812--vista-de-caracas-1812-commons-vista-de-caracas--épocas-1772-y-1843). El árbol y el pavimento son muestras independientes junto a la fachada. La maqueta se mantiene igual entre épocas y no representa un inmueble ni una calle históricos.

Ambas variantes usan la misma escena de ensayo. El control clásico muestra materiales sin los tres tratamientos. No sustituye una captura del mapa para contrastar la fidelidad histórica ni mide el coste del shader de ciudad. La muestra emplea el renderer y la gestión de color del visor, una copia de su cámara, su luz hemisférica y su sol. La sombra se limita a una caja de 18 m y usa 1024² texeles en completo y 512² en liviano. No aplica el acabado de tinta ni el posprocesado del mapa. Al cerrar, el laboratorio libera las instancias, geometrías, materiales, textura y mapa de sombras propios.

## Repetir los pares

Con el visor servido en el puerto 5199, o sustituyendo la URL por la de tu servidor, ejecuta

```sh
node tests/e2e/capturas-laboratorio.mjs http://localhost:5199/ test-results/lab-a
node tests/e2e/capturas-laboratorio.mjs http://localhost:5199/ test-results/lab-b
diff -rq test-results/lab-a test-results/lab-b
```

Cada ejecución escribe ocho PNG de 960 × 600 sin interfaz con Chromium, SwiftShader, semilla 1 y perfil completo. Usa los nombres `aerea`, `oblicua`, `intermedia` y `a-pie` de las [cámaras de referencia](capturas-referencia.md). En las tres primeras se mantienen la distancia y la inclinación de G00. En la última, el ojo está a 1,6 m de altura y a 14 m del centro. El zoom óptico recorta el campo para llenar la pantalla con la muestra. Las tomas están centradas en la maqueta, por lo que se comparan entre sí dentro del mismo entorno y encuadre. Para ver la ciudad completa, sigue usando las capturas de referencia de G00.

### Probar la distancia

Añadir `&niveles=1` activa el gestor de [niveles](graficos-niveles.md) en la baldosa sintética de la maqueta. En experimental, pasar de aérea a pie y volver a oblicua. Las casillas expresan la preferencia. La distancia y el tamaño proyectado deciden si se aplican los tonos por teja y el grano del friso. El friso libera el mapa cuando deja de usarse. Sin esta opción el laboratorio permite comparar los tratamientos incluso desde lejos. El mínimo siempre usa los materiales de base.

El ensayo de integración con atlas sintético de 384 × 256 texeles repite tres recorridos entre dos baldosas y el valle. Cada entrada cercana comparte una sola textura entre cinco categorías. En completo y liviano se estiman 393 216 bytes por visita y cero al volver al valle. En mínimo no se pide ninguna. Los [costes del visor](mediciones-g01.md) se miden aparte.
