# Comparación y verificación de los gráficos de Caracas

[Plan #819](https://github.com/grunch/caracas/issues/819) · [Matriz por año](extension.md) · [Catálogo y créditos](graficos-materiales.md)

## Qué mirar

El color de la visita usa los acabados por defecto. Se puede volver a la apariencia anterior con `?graficos=clasico`. En mínimo se conserva el color, con los detalles cercanos apagados. Para comparar, entrar a pie junto a la Catedral, mirar la esquina de La Torre y pasar de 1772 a 1911, 1936 y 1946. La fachada colonial, el chaflán y la esquina curva obedecen a la [cronología de la parcela](esquina-la-torre.md).

## Antes y después

Base de G05 frente a G13, mismos datos, cámara, año, perfil completo y color. Resolución 1120 × 700, semilla 819 y movimiento reducido. Se compararon 34 pares. Estos seis se pueden ampliar.

| Vista | Al empezar G05 | Con G13 |
|---|---|---|
| 1772 · Puestos y vendedores | ![Antes, Puestos y vendedores](capturas/g13/inicio-mercado-1772.webp) | ![Después, Puestos y vendedores](capturas/g13/final-mercado-1772.webp) |
| 1843 · Rejas y balcones | ![Antes, Rejas y balcones](capturas/g13/inicio-torre-1843.webp) | ![Después, Rejas y balcones](capturas/g13/final-torre-1843.webp) |
| 1889 · Coche y viajeros en Caño Amarillo | ![Antes, Coche y viajeros en Caño Amarillo](capturas/g13/inicio-estacion-1889.webp) | ![Después, Coche y viajeros en Caño Amarillo](capturas/g13/final-estacion-1889.webp) |
| 1911 · Chaflán de Escofet | ![Antes, Chaflán de Escofet](capturas/g13/inicio-hotel-1911.webp) | ![Después, Chaflán de Escofet](capturas/g13/final-hotel-1911.webp) |
| 1936 · Curva del Hotel Madrid | ![Antes, Curva del Hotel Madrid](capturas/g13/inicio-hotel-1936.webp) | ![Después, Curva del Hotel Madrid](capturas/g13/final-hotel-1936.webp) |
| 1946 · Patio y balcones al sur de la plaza | ![Antes, Patio y balcones al sur de la plaza](capturas/g13/inicio-patio-1946.webp) | ![Después, Patio y balcones al sur de la plaza](capturas/g13/final-patio-1946.webp) |

Entre G12 y G13 se conservaron los píxeles de las 12 tomas de control en liviano, 412 × 820. [Plaza de 1936 antes](capturas/g13/movil-base-arboles-1936.webp) y [después](capturas/g13/movil-actual-arboles-1936.webp). Emulación de pantalla en Chromium de escritorio, sin teléfono físico.

## Memoria de la vista cercana

Las piezas de un mismo nivel comparten una llamada por celda y material. La plantilla de caja se crea una vez. Los lotes generales reutilizan el atributo de color y ahorran 12 bytes por instancia. Si todo el lote queda adosado al muro se suprime la cara posterior. Los balcones y los lotes mixtos conservan sus seis caras. El lote de figuras se crea al aparecer el primer actor. Se retira su dibujo al salir del campo visual. El búfer queda disponible para la siguiente entrada.

La ciudad sigue pidiendo primero el centro. Se actualiza la cola de carpintería con cada desplazamiento y se descartan las piezas caducadas antes de crear las del año nuevo. Si la cámara o su destino necesitan teselas finas, la caché conserva hasta ocho entradas. Al superar ese máximo, se liberan primero las texturas sin uso que llevan más tiempo sin pedirse. Así se evitan descargas repetidas al ir y venir en un borde. Cuando ninguna vista necesita teselas finas, se liberan todas. Las solicitudes lejanas que siguen en curso se cancelan.

En liviano se limita el ramaje a 32 árboles a 40 metros, se exigen 48 píxeles para el árbol detallado y se recorta a 2000 metros la sombra del caserío. Se conservan los 1200 metros de sombra del arbolado para cubrir el detalle visible. En mínimo el umbral del árbol pasa a 72 píxeles y se omiten las sombras y las figuras. En movimiento ambos perfiles pueden bajar hasta 0,75 píxeles por punto y vuelven a su resolución al quedar quietos.

## Ensayo de texturas en el centro

Se compararon las dos teselas de 3072 × 3072 de la vista central de 1936, en el mismo navegador Chromium con ANGLE y RTX 2060. El WebP del release se descomprimió a PNG sin redimensionar. Se usó Basis Universal 1.16.4 con `-ktx2 -mipmap -q 200`. Para WebP se midió createImageBitmap y para KTX2 el transcodificador de Three.js, desde memoria. Se calentó una vez por combinación y se tomó la mediana de tres repeticiones adicionales. La carga de GPU incluye initTexture y gl.finish. Tiempos en milisegundos.

| Tesela | Formato | Bytes del archivo | Decodificación | Carga y mipmaps | Memoria con mipmaps |
|---|---|---:|---:|---:|---:|
| 3-1 | WebP | 1 903 820 | 160 | 57 | 48 MiB |
| 3-1 | KTX2 | 1 891 697 | 87 | 1 | 12 MiB |
| 3-2 | WebP | 1 294 066 | 121 | 48 | 48 MiB |
| 3-2 | KTX2 | 1 603 101 | 71 | 2 | 12 MiB |

El primer KTX2 tardó 232 ms frente a 173 ms para WebP. KTX2 entregó 12 niveles comprimidos BC7 (12 582 960 bytes). WebP genera la cadena de mipmaps al subir a la GPU y su coste se estima como RGBA8. Los dos KTX2 sumaron 296 912 bytes adicionales, antes del transcodificador. La mejora de memoria merece otra prueba en hardware móvil con un formato nativo y contraste de legibilidad de la hoja. Se conserva WebP y el release vigente. No se añade una descarga de texturas al arranque.

## Reproducción

Con el build de producción y los datos completos en el servidor local, ejecutar desde el repositorio los siguientes comandos usando un puerto disponible.

```sh
node tests/e2e/medir-duracion-graficos.mjs http://localhost:4173/
node tests/e2e/medir-rendimiento.mjs http://localhost:4173/ --gpu
node tests/e2e/medir-rendimiento.mjs http://localhost:4173/ --gpu --movil
```

El primer recorrido alterna ocho vistas, color, tinta y las seis épocas. Se vuelve al valle, se espera la retirada de los detalles y se mide el heap de la página después de recolectar. Esa cifra excluye los trabajadores y la GPU. El informe de rendimiento usa otro método. Los recuentos de geometrías y texturas los da el renderizador.

## Reversión local con el mismo origen

Con un único contexto de Chromium se visitó dos veces el sitio construido. Se sirvió luego una compilación de prueba con el selector clásico como valor por defecto. Se restauró la aplicación actual usando el paquete anterior datos-2026-12-20-7925089, se volvió al vigente datos-2026-12-21-c00660c y se probó el comparador clásico por URL. Se recorrieron las seis épocas en cada paso. La caché del service worker guardó ciudad.pak bajo el identificador del manifiesto correspondiente, de 7118e823 a c546e844 y de vuelta a 7118e823 (prefijos SHA-256).

El primer ensayo con el servidor estático de Python conservó el manifiesto nuevo al devolver 304 para el archivo de fecha anterior. En la repetición se sirvió cada cambio de versión como una publicación nueva, revalidando la respuesta sin reutilizar la fecha del tar. En una reversión real hay que comprobar el identificador servido antes y después del cambio y asegurarse de que la caché HTTP revalida el manifiesto. Se conservaron los releases publicados.

## Límites

La geometría de puertas, el relieve y el nivel de detalle del generador siguen condicionando el aspecto de los edificios corrientes. Las personas se concentran en el mercado, la plaza y la estación. Las olas con movimiento se restringen a un tramo del Guaire. La matriz de épocas, la procedencia y el alcance de estas decisiones se documentan en los enlaces anteriores.

## Resultado de duración

El primer ensayo de diez vueltas conservó 373 geometrías y 20 texturas. Al prolongarlo se pasó de 367 a 381 geometrías en otra sesión. Se registraron altas de mallas que ya existían antes del recorrido. La sonda de [subir-geometria](../src/subir-geometria.js) las transfiere durante el reposo. También se identificó un suelo de La Torre oculto al alejarse, que ahora se libera al salir de su margen.

La prueba espera la transferencia de las baldosas de casas e hitos y la retirada de las celdas cercanas antes de cada lectura. Una repetición pasó de 595 a 596 geometrías en la vuelta 8 y falló el control de estabilidad. El seguimiento por identificador mostró la primera carga del grupo de árboles cercano de 1911 al norte de la plaza (celda 0,−1, vida 4–5). La cámara podía pasar de la estación al río sin llegar a verlos. Se añadió una parada en ese arbolado, con el mismo criterio de aprobación.

En las 50 vueltas del recorrido de ocho vistas se registraron exactamente 596 geometrías, 23 texturas, cero teselas finas y cero instancias de carpintería al volver al valle. Tras incluir el centro de cada casa en la comprobación de la época, se repitieron las 50 vueltas con los mismos recuentos. El heap de la página pasó de 17,47 a 18,09 MiB y alcanzó 18,12 MiB. Se puede repetir indicando 50 como segundo argumento del medidor de duración. [Protocolo de rendimiento](../specs/10-rendimiento.md).

## Rendimiento comparado

Tres corridas consecutivas por build, sin capturas simultáneas. Las mediciones comparativas usaron un servidor HTTP local sin la compresión de transporte de Pages. Las cifras de transferencia de la tabla corresponden a ese servidor. Chromium con ANGLE y GPU RTX 2060, Ryzen 7 4800H, release datos-2026-12-21-c00660c. El medidor usa 1772 al abrir y estima la VRAM. Los extremos de cada muestra son el mínimo y el p90 por rango más próximo. La base es main al iniciar G05, con G04 integrada. La columna de la rama incluye hasta G13.

| Medida | Base · mediana (mín.–p90) | Rama · mediana (mín.–p90) |
|---|---:|---:|
| casasMs | 5507 (5479–5763) | 5727 (5651–5822) |
| tareaMasLargaMs | 615 (611–648) | 598 (465–631) |
| bytesAlAbrir | 10494046 (10494046–10494046) | 10547117 (10547117–10547117) |
| heapMB | 215 (215–215) | 215 (215–228) |
| triangulosCentro | 1674300 (1674300–1674300) | 1674300 (1674300–1674300) |
| msPorCuadroCentro | 6.4 (6.3–7.9) | 6.5 (6.4–7.2) |
| triangulosValle | 1241594 (1241594–1241594) | 1241594 (1241594–1241594) |
| llamadasValle | 146 (146–146) | 146 (146–146) |
| vramGeometriaMB | 316.7 (316.7–316.7) | 316.7 (316.7–316.7) |
| vramTexturasMB | 168.6 (168.6–168.6) | 168.6 (168.6–168.6) |

La diferencia acumulada al abrir es de 53 071 bytes. El centro conserva los triángulos y el valle las llamadas. La tarea más larga pasa de 615 a 598 ms y excede el tope de 500 ms. La mediana de G12 fue 625 ms. Las casas tardan 5727 ms, dentro del tope de 6000 pero por encima del objetivo de 5000. La mediana del centro pasa de 6,4 a 6,5 ms. La transferencia y la memoria gráfica todavía superan las metas de 8 MB y 200/150 MB. Los límites se mantienen.

Las series variaron con la carga del equipo. Una serie previa con pruebas en paralelo dio 6829 ms de casas. Las tres series aisladas de G13 dieron 5656, 5761 y 5727 ms de casas y 593, 604 y 598 ms de tarea larga. Las medianas de tarea larga de la base fueron 442, 401 y 615 ms. La tabla recoge la última repetición, con la corrección del cambio de época en casas profundas. La variación en la base impide atribuir una mejora de tiempo al cambio.

En tres corridas adicionales con `--movil` (390 × 844, perfil liviano, red y CPU limitadas por DevTools, la misma GPU), las medianas de cuadro fueron 11,7 ms en el centro, 12,8 en el valle y 12,4 de cerca. La mediana de la marca centroListo con `?sinintro` fue 36 141 ms (36 074–36 872) y 5 777 770 bytes. La marca mide el centro, antes de terminar la carga de todas las casas. La mediana del heap fue de 61 MB (58–65), con 316,7 MB estimados de geometría y 94,5 MB de texturas. El contraste con el equipo físico figura a continuación.

## Prueba en teléfono físico

El 22 de diciembre de 2026 se probó la versión de producción de G13 en un Pixel 11 Pro con Android 17, Chrome 159 y WebGL 2. El área útil era de 411 × 796 puntos, con una densidad de 2,625. Chrome abrió el sitio construido localmente con los datos completos, servido por USB con gzip. Se usaron `?sinintro&sinsw&medir`, el nivel automático y luego `&minimo`. La prueba activó el color y levantó la ciudad. En ambos perfiles se pudo mover la cámara durante la carga y recorrer las seis épocas en color. No se observó pérdida de contexto en las lecturas.

La tabla muestra la primera serie. Se descartaron los primeros 12 cuadros y se tomó la mediana de los 60 siguientes con el panel de medición activo. Para el giro se sumaron 0,002 radianes por cuadro. El centro está en (0, 0), a 1500 m, con inclinación 0,8. La vista cercana es orbital sobre (64, −87), a 26 m, con giro inicial −2,7 e inclinación 0,45. Las dos cifras de cada columna son cuadros por segundo en reposo y durante el giro.

| Perfil | Centro 1772 | Cerca 1772 | Centro 1946 | Cerca 1946 |
|---|---:|---:|---:|---:|
| Liviano automático | 40 / 40 | 40 / 40 | 40 / 30 | 30 / 24 |
| Mínimo | 59 / 40 | 40 / 40 | 40 / 40 | 30 / 40 |

En 1946 el perfil liviano redujo la resolución de 1 a 0,75 píxeles por punto. Aun así, el giro cercano quedó por debajo de 30 fps, con un p90 de 41,8 ms. Una segunda visita en mínimo dio 60 / 60 en el centro de ambos años, 60 / 60 cerca en 1772 y 40 / 40 cerca en 1946. Con el servidor local, el primer control que encontró las casas y la línea de tiempo listas se produjo a los 8,6 s en liviano y a los 19,3 y 17,6 s en mínimo. Son observaciones puntuales. La caché HTTP, el orden y la carga del teléfono pueden influir. No estiman el tiempo de descarga desde internet.

En otra visita sin el panel se revisaron capturas a pie de La Torre en 1772 y de la esquina del Hotel Madrid en 1936 y 1946. Se ven la teja y los vanos rectos del primer corte y la esquina curva con arcos y balcones de los dos últimos. Al detenerse la cámara no había lotes pendientes. El recorrido fue automatizado con Playwright. No se probaron gestos manuales ni iOS. La prueba valida este equipo y deja pendiente la comparación de [T76 en otros equipos](../specs/10-rendimiento.md).

## Verificación del sitio publicado

El 22 de diciembre de 2026 se verificó en [caracas.city](https://caracas.city/) la [publicación de G13](https://github.com/grunch/caracas/actions/runs/51058825489). La versión del JavaScript servido correspondía a [f0c6dbd](https://github.com/grunch/caracas/commit/f0c6dbdc4cbcbb94ba6149507f1960af8a389a27), con el mismo árbol de archivos que el cambio revisado en [#958](https://github.com/grunch/caracas/pull/958). Se mantuvo el release de datos del 21 de diciembre.

En Chromium, con Playwright y GPU, se abrió la entrada normal en un contexto nuevo y se repitió en la misma pestaña con el service worker activo. Tras cerrar la bienvenida se recorrieron las seis épocas en cada visita. Las casas cargaron en color con el detalle habilitado. La clave de ciudad.pak en la caché correspondía al manifiesto servido (prefijo 7118e823). Se repitieron las seis épocas en [modo clásico](https://caracas.city/?graficos=clasico), con la carpintería adicional desactivada. En estas visitas no se detectaron errores de ejecución ni de compilación de shaders.

Se probaron además las entradas liviana y mínima. La primera conservó el detalle cercano y la segunda lo desactivó. En el perfil completo la visita activó los materiales, el volumen, el suelo y el ambiente de La Torre. Las seis vistas públicas con la cámara y la semilla del apartado [Antes y después](#antes-y-después) coincidieron píxel por píxel con las capturas locales de control previas a la conversión a WebP. La reversión del valor predeterminado y del paquete de datos se ensayó en local.
