# La luz de la plaza

La visita histórica usa el perfil físico de forma predeterminada. Para comparar, abre la misma URL con
`?luz=clasica` o `?luz=fisica`. El perfil mínimo y los visores de La Torre y del laboratorio usan su propia
iluminación. La opción `?graficos=clasico` también conserva la versión anterior.

## Qué cambia

La orientación es una decisión visual inspirada en la [Plaza Mayor de Santafé](https://vozhistorica.com/plaza-mayor/).
No representa una hora documentada de Caracas. La plaza de 1772 sigue siendo un mercado de tierra. Se mantienen
las fuentes históricas, las plantas y la cronología de los edificios. Los materiales y patrones son del proyecto.

- Un sol fijo a 21,7° de altura, de color `#ffe2b0` e intensidad 3,38, entra de lado. Al girar, la vista
  cambia qué caras quedan visibles y dónde se ve el reflejo. El mapa de sombras comparte ese vector.
- Three.js precalcula una atmósfera con turbidez 3,2, Rayleigh 1,6 y Mie 0,004 con direccionalidad 0,78.
  Un cubo PMREM de seis niveles proporciona luz difusa y reflejada. Su intensidad es 0,24. Sin soporte para
  color flotante se conserva la luz directa y el material base.
- El brillo usa GGX y Fresnel. Cal, barro, piedra, madera, vidrio, lona y tierra tienen distinta rugosidad.
  Los dos mapas de la capa actual ceden sus ranuras al entorno y al atlas de la ciudad en la visita histórica.
- El atlas se pide cuando un motivo de 10 metros cubre al menos 16 píxeles. Se suelta por debajo de 12, en
  tinta o al abrir la capa actual. La textura incluye niveles filtrados. Las derivadas atenúan el relieve
  cuando su detalle deja de resolverse. El relieve es el grano del friso y va solo en las paredes claras, y en
  la tierra, la piedra y los caminos de los hitos. No lo llevan las puertas y ventanas con sus marcos, los
  techos, las calles, la madera, los sillares, los pisos lisos ni lo oscuro (granito, bronce, hierro, copas):
  ya traen su dibujo. Los árboles comunes son aparte: sus hojas y troncos usan otra celda del mismo atlas
  (`detalleVisita`), que no pasa por esta regla. La fuerza del relieve (0,03) se eligió a ojo; con 0,12 la cal
  parecía papel arrugado.
- La salida usa ACES Filmic a 0,99 en color. El destino lineal de media precisión se restringe a equipos
  compatibles y al presupuesto de memoria. Los demás mantienen el destino sRGB de ocho bits. El alfa identifica
  las cubiertas y se desactiva el multimuestreo durante la transición a tinta.
- El campo visual de la plaza baja de 24° a 14°. Se compensa la focal en la distancia y se desplaza el
  objetivo según el espacio libre real. Volver al valle recupera la perspectiva de navegación.

## Reproducción

1. Con la muestra del visor, abrir el mercado en 1772. Desde `lab.cam.now`, guardar el encuadre y girar
   en pasos de 90° hasta completar la vuelta. Comparar la fachada de la Catedral, una cubierta y los toldos.
2. Leer `lab.estadoLuz()`, `lab.estadoAtlas()` y `lab.acabado.estado`. Para observar el mismo material sin
   la contribución especular, usar `lab.reflejos(false)` y restaurarla con `lab.reflejos(true)`.
3. Alternar tinta, color y la vista de hoy, y recorrer las seis épocas. Redimensionar sin tocar la cámara
   y después de arrastrarla. Verificar que el reajuste solo se haga cuando se conserva el encuadre automático.
4. Comparar las compilaciones sobre el mismo hardware y la misma muestra. Las pruebas con SwiftShader
   permiten detectar errores gráficos y medir asignaciones. Para validar fluidez, medir con GPU real
   según [el presupuesto de rendimiento](../specs/10-rendimiento.md).
