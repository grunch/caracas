# A pie en La Torre

[Informe de rendimiento](../../rendimiento-g00.md) · [#825](https://github.com/grunch/caracas/issues/825) · 20 de diciembre de 2026

La vista orbital no baja a la altura de los ojos. Para medir la calle se usa el botón Caminar y el punto de partida de [#824](https://github.com/grunch/caracas/issues/824). Se comprueba que haya desplazamiento, se vuelve al mapa y se repite tres veces en la misma página. La vuelta al mapa reutiliza `torre_intermedia`. Este complemento es independiente de las nueve corridas de arranque.

| Vuelta | Metros | Mediana | p90 | Triángulos | Llamadas | p90 al volver | Geometrías | Texturas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| E36-1 | 1,5 | 9,6 | 10,1 | 4.167.814 | 243 | 10,4 | 496 | 25 |
| E36-2 | 1,4 | 8,4 | 8,7 | 4.167.814 | 243 | 9,1 | 496 | 25 |
| E36-3 | 1,6 | 9,7 | 10,1 | 4.167.814 | 243 | 8,8 | 496 | 25 |
| E72-1 | 1,1 | 6,2 | 6,5 | 2.655.191 | 131 | 6,6 | 434 | 18 |
| E72-2 | 1,1 | 6,1 | 6,3 | 2.655.191 | 131 | 6,5 | 434 | 18 |
| E72-3 | 1,5 | 6,3 | 6,6 | 2.655.191 | 131 | 6,7 | 434 | 18 |
| M36-1 | 2,2 | 13,8 | 14,8 | 3.784.975 | 163 | 16,4 | 473 | 19 |
| M36-2 | 1,8 | 13,9 | 14,7 | 3.784.975 | 163 | 15,7 | 473 | 19 |
| M36-3 | 1,7 | 13,2 | 14 | 2.797.191 | 88 | 15,6 | 473 | 19 |

Se indican ms por cuadro y metros de desplazamiento horizontal. El recuento a pie se toma en el cuadro posterior a soltar W y puede reutilizar el mapa de sombras. Las dos últimas columnas son contadores de recursos de Three.js al terminar el tramo a pie. A igual número de cuadros, una velocidad de dibujo diferente cambia la distancia recorrida. Es una prueba de movimiento y retorno, con un punto inicial común, sin igualdad garantizada del encuadre final.

## Cómo repetir el tramo

Seguir la preparación del [informe](../../rendimiento-g00.md) en la misma revisión. El bloque siguiente usa la primera parte del medidor, hasta que termina de recorrer las vistas. Cambia la parte final por la prueba a pie. La copia se deja a la misma profundidad de directorios para conservar las rutas relativas de las importaciones. El archivo original queda intacto.

```sh
sed '/^const detalleCasas=/,$d' tests/e2e/medir-rendimiento.mjs > .cache/g00/calle.mjs
cat >> .cache/g00/calle.mjs <<'JS'
const inicio = { x: 51.86551354512957, z: -36.86640791506327, yaw: -0.9618462494418691 }
const pasos = []
for (let vuelta = 1; vuelta <= 3; vuelta++) {
  await pagina.evaluate(v => {
    window.lab.cam.jump({ ...v, dist: 40, pitch: 0.3 })
    document.getElementById('caminar').click()
  }, inicio)
  await esperar('la calle', { activo: () => window.lab.aPie.activo })
  await pagina.waitForTimeout(1500)
  const tramo = await pagina.evaluate(async n => {
    const { aPie, renderer, pedirCuadro } = window.lab
    const gl = renderer.getContext(), pixel = new Uint8Array(4)
    const desde = aPie.estado, tiempos = []
    const tecla = tipo => window.dispatchEvent(new KeyboardEvent(tipo, { code: 'KeyW' }))
    tecla('keydown')
    try {
      for (let i = 0; i < n; i++) {
        pedirCuadro(1)
        const t = performance.now()
        await new Promise(ok => requestAnimationFrame(ok))
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
        tiempos.push(performance.now() - t)
      }
    } finally { tecla('keyup') }
    const hasta = aPie.estado
    if (Math.hypot(hasta.x - desde.x, hasta.z - desde.z) < 0.01) throw Error('Sin avance')
    renderer.info.autoReset = false
    renderer.info.reset()
    pedirCuadro(2)
    await new Promise(ok => requestAnimationFrame(ok))
    const { calls, triangles } = renderer.info.render
    renderer.info.autoReset = true
    const { geometries, textures } = renderer.info.memory
    aPie.salir()
    return { desde, hasta, tiempos, calls, triangles, geometries, textures }
  }, CUADROS)
  pasos.push({ vuelta, ...tramo, mediana: mediana(tramo.tiempos), p90: percentil(tramo.tiempos, 0.9),
    regreso: await medirVista(VISTAS.torre_intermedia) })
}
writeFileSync(valorDe('--salida'), JSON.stringify({ gpu, calidad, epoca, inicio, pasos }, null, 2))
await navegador.close()
JS

for serie in escritorio-1936 escritorio-1772 movil-1936
do
  set --
  if [ "$serie" = movil-1936 ]; then set -- --movil; fi
  node .cache/g00/calle.mjs http://localhost:4385/ --gpu "$@" \
    --epoca "${serie#*-}" --vistas .cache/g00/vistas.json \
    --salida ".cache/g00/calle-$serie.json" || exit 1
done
```
