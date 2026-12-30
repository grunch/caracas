# Tomas repetibles a escala humana

Usar los datos completos. Caño Amarillo queda fuera de la muestra de un kilómetro cuadrado.
Preparar el visor con `npm run datos:bajar`, `npm run build` y
`node tools/rendimiento/servir.mjs dist --puerto 5264`. Usar un puerto propio según AGENTS.md.
En desarrollo funciona también Vite. En otra terminal, desde la raíz del repositorio:

```sh
set -e
url=http://localhost:5264/
for formato in escritorio movil; do
  opciones=--gpu
  if [ "$formato" = movil ]; then opciones="--gpu --movil"; fi
  ruta=".cache/escala/$formato"
  node tests/e2e/capturas-escala.mjs "$url" "$ruta/directo" $opciones
  node tests/e2e/capturas-escala.mjs "$url" "$ruta/inverso" $opciones --inverso
  node tests/e2e/comparar-escala.mjs "$ruta/directo" "$ruta/inverso"
done
```

El [guion](../../tools/escala-lib.mjs) fija semilla 1101, color, año, distancia y segundos.
Controlar cada navegador por separado. Sin `--gpu` se usa SwiftShader. El formato de móvil
es una ventana de 390 × 844 con el perfil liviano, el de escritorio 1280 × 720 con el completo.
Ambos usan un píxel por punto. Las cifras del navegador de escritorio no miden un teléfono.

1. Comparar el mercado y La Torre en 1772, la calle de Veroes a Las Ibarras en 1889, la estación y el
   jardín en 1911. El contraluz apunta hacia el sol de [iluminación física](../../src/graficos/sol.js).
2. Examinar las cinco fases del actor 0 desde el mismo punto a pie. Solo las capturas admiten fijar
   la hora de los habitantes. La animación se muestrea sin depender de la velocidad de la máquina.
3. Revisar entrada y retirada a 95, 65 y 40 m, el mínimo orbital. Cerrar con el valle en 1946.
   La segunda pasada empieza allí en un contexto nuevo y recorre el mismo guion al revés.

Cada carpeta guarda 17 PNG y `tomas.json`. La captura requiere planos al día, casas, árboles, hitos,
olas finalizadas, atlas y red estables, cola de detalle vacía, sin errores de página ni recursos
fallidos. El control rechaza escenas vacías y la ausencia del actor de plaza aunque haya un
peatón de calle con el mismo número. El E2E reproduce parada, giro y parada en la muestra.

La comparación exige coincidencia de cámara (posición y objetivo al milímetro), modo, perfil,
resolución, reloj y poses. Para el ráster del mismo navegador y GPU se admiten hasta tres niveles
por canal y hasta 1 % de píxeles fuera de esa tolerancia como umbral de revisión. Mirar de todos modos
los zapatos, bordes finos y sombras a escala real. Al cambiar de GPU repetir los dos órdenes
en cada equipo y cotejar visualmente entre equipos. No trasladar el umbral entre renderizadores.

## Controles de 1911

Parada antes de corregir el paso, con los datos de `datos-2026-12-30-76f9f5f`. Los pares muestran
el mismo instante alcanzado en orden distinto. Las imágenes de revisión son WebP. La comparación
numérica usa los PNG originales.

| Formato | Directo | Inverso |
| --- | --- | --- |
| Escritorio | ![Llegada](../capturas/v00/escritorio-directo.webp) | ![Regreso](../capturas/v00/escritorio-inverso.webp) |
| Móvil | ![Llegada](../capturas/v00/movil-directo.webp) | ![Regreso](../capturas/v00/movil-inverso.webp) |
