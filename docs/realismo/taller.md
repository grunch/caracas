# Taller del paseo

## Mercado de 1843

La [vista del mercado](../../fuentes/imagenes/README.md) atribuida a 1852 orienta la densidad de la escena, los toldos y la presencia de animales. La altura de los apoyos, la huella de las mesas y la circulación proceden del modelo de la plaza del visor. La costura de la lona, el tejido de las cestas, los colores de las frutas y el aparejo son interpretaciones. La vista no permite identificar al vendedor ni acreditar esas mercancías en esos puestos. Se conserva el mercado anterior en 1772.

Las superficies son diseños propios del proyecto. El taller no importa mallas de terceros. Desde la raíz, para reproducir las piezas con Blender 5.2 LTS se puede ejecutar

```sh
flatpak run org.blender.Blender --background --factory-startup --python-exit-code 1 \
  --python "$PWD/tools/taller/mercado.py" -- "$PWD/src/graficos/modelos/mercado.js"
```

Cada pieza del módulo de geometría contiene posiciones enteras en milímetros e índices de triángulos. El eje vertical es +Y, la marcha es +Z y el suelo está en cero. Se calculan las normales después de cuantizar. El visor aplica el color por pieza, con UV de planta para la lona. El perfil intermedio tiene menos divisiones de la tela y menos tejido en relieve. La mula usa las mismas secciones de cuerpo a ambas distancias y pierde correas secundarias en el nivel intermedio.

En Alto con `?realismo=1`, acercarse desde el este a la fila central. Comprobar los dos primeros puestos al oeste del pasillo y cambiar a 1911. Al volver, comprobar la sombra bajo la mesa. Para comparar, añadir `&sinDetalle=puestos`. La carga se inicia a 40 m del par y se retira al salir a 46 m. El detalle de primer plano entra a 18 m y se conserva hasta 21 m. Esos radios se miden respecto al centro aproximado del par. La selección de la mula depende también del reparto y de la cámara.
