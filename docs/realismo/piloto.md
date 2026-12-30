# Caracas a escala humana

[Láminas de escala y vestuario](referencias.md)

El [proyecto #1101](https://github.com/grunch/caracas/issues/1101) empieza en la Plaza Bolívar de 1911.
Desde el banco se deben distinguir el apoyo de los zapatos, la veta de cada listón, los huecos de las
copas y la profundidad de las aberturas de la cuadra. Una imagen quieta permite comparar materiales.
Para evaluar la marcha hay que ver la llegada, la parada, el giro y la salida.

![Plaza Bolívar de 1911, toma de partida](../capturas/readme/a-pie.webp)

## Qué ya tenemos

- [G00–G13](../cierre-grafico.md) dejaron mediciones, comparación clásica, acabados en color,
  detalle por celda y figuras cercanas. Conservar las rutas de tinta, hoy y regreso al valle.
- [G14](../../specs/07-plan-de-implementacion.md) incorporó el encuadre de plaza, materiales del
  mercado, distancia intermedia, suavizado de bordes, contacto y atlas compartido.
- [G15](../luz-fisica.md) aplica sol lateral, entorno prefiltrado, reflejos y transformación de
  color. Los [árboles comunes](../vegetacion.md) tienen detalle propio. Los de la plaza pertenecen
  al hito. Mantener lisos los pisos que no llevan grano de friso.
- [Calidad](../../src/calidad.js) protege al equipo. La [resolución](../../src/resolucion.js) responde
  al movimiento. [Las guacamayas](../../src/guacamayas/capa.js) ya usan huesos en textura y carga diferida.

## Dos controles de partida

Correr desde la raíz de la revisión e05129e0 con las dependencias de npm instaladas. No hacen
falta planos, navegador ni GPU. Estas cuentas describen la base. Cambiarán al corregir el modelo.

### El último paso

Medir la distancia tridimensional entre centros del mismo zapato un microsegundo antes y después
de la parada de ida sobre superficie plana. Elegimos el ciclo siguiente para evaluar tiempos positivos.
Los índices 0 y 2 son los zapatos del único actor en el lote de óvalos de esa revisión.

```sh
node --input-type=module <<'JS'
import { Group, Matrix4, Vector3 } from 'three'
import { caminar, reparto } from './src/graficos/habitantes.js'
import { figuras } from './src/graficos/figuras.js'
const grupo = new Group(), modelo = figuras(grupo)
for (const [epoca, k] of [[1, 1], [4, 6], [4, 12]]) {
  const actor = reparto(epoca).find(a => a.k === k)
  const duracion = actor.largo / (1.08 + .07 * (k % 5))
  const parada = duracion + 2 * (duracion + 2.5) - k * 3.73 - 8
  function zapatos(t) {
    const p = caminar(actor, t)
    modelo.iniciar()
    modelo.actor(actor, epoca, p.x, 0, p.z, p.giro, p.paso, p.gesto, p.fase)
    modelo.terminar()
    return [0, 2].map(i => {
      const m = new Matrix4()
      grupo.children[1].getMatrixAt(i, m)
      return new Vector3().setFromMatrixPosition(m)
    })
  }
  const antes = zapatos(parada - 1e-6), despues = zapatos(parada + 1e-6)
  console.log(epoca, k, Math.max(...antes.map((p, i) => p.distanceTo(despues[i]) * 100)).toFixed(2))
}
modelo.liberar()
JS
```

El mayor salto de ambos zapatos es de 15,34 cm en el mercado, 11,76 cm en la plaza y 25,19 cm
en la estación. V02 debe revisar ambos sentidos y separar este salto de la deriva durante el apoyo.

### Identidad de materiales

Contar las entregas al lienzo antes de agrupar geometría. El color solo sirve aquí para localizar
las tablas originales y detectar la pérdida de su etiqueta. No identifica el material en producción.

```sh
node --input-type=module <<'JS'
import { Color } from 'three'
import { MAT } from './src/hitos/lienzo.js'
import { plazaBolivar } from './src/hitos/datos/plaza-bolivar.js'
import { plazaBolivarModelo } from './src/hitos/plaza-bolivar.js'
for (const parte of plazaBolivar.partes) {
  const piezas = {}
  let tablasLisas = 0
  const receptor = {
    en() { return this },
    siguiendo() { return this },
    geo(g, { mat, color }) {
      const nombre = Object.keys(MAT).find(k => MAT[k] === mat)
      piezas[nombre] = (piezas[nombre] ?? 0) + 1
      if (parte.capa === 'jardin' && mat === MAT.LISO && new Color(...color).getHexString() === '69503a') tablasLisas++
    },
  }
  plazaBolivarModelo(receptor, parte)
  console.log(parte.anio, parte.capa, piezas, tablasLisas)
}
JS
```

El jardín desde 1889 tiene 610 piezas lisas, incluidas las 40 de los bancos, y ocho de césped.
En 1911 el suelo aporta 845 lisas y el arbolado 176. El mercado de 1772 conserva 240 piezas
de madera etiquetadas. Los brazos añadidos por la capa de comercios quedan fuera de la cuenta.

## Cómo decidir el avance

Seguir las [filas del plan](../../specs/07-plan-de-implementacion.md) y dejar pruebas del resultado
integrado en cada fase. Repetir el control si otro PR altera el resultado. Comparar con cámara,
semilla, reloj, año y tamaño fijos. Registrar revisión, release de datos, navegador, equipo y omisiones.

1. V00–V03 fijan las fuentes, mediciones, límites del dispositivo, paso y escala de los muebles.
2. V04–V07 integran siluetas, gestos, piso, fachadas y luz. Las mejoras se prueban por separado.
3. V08 exige revisar todo el piloto antes de extenderlo en V09. Conservar la base al fallar un recurso.
4. V10 contrasta el presupuesto de red y GPU con [las mediciones](../../specs/10-rendimiento.md)
   en equipos reales. V11 comprueba despliegue, caché y reversión. Mantener el nivel anterior
   donde falte evidencia. Las capturas de escritorio con ventana móvil solo acreditan el encuadre.

Bajo conserva la apariencia actual del equipo. Para la primera zona se ensayan hasta 2 MiB
adicionales en Medio y 6 MiB totales adicionales en Alto. La elección automática debe respetar el
techo del equipo. Las mejoras visuales no modifican la cronología ni autorizan a completar lagunas
históricas con detalles de otras ciudades.
