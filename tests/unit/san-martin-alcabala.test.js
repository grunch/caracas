import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { MARCAS_AVENIDAS } from '../../src/caminos-datos.js'
import { FICHAS_TRANSPORTE } from '../../src/transporte-fichas.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/san-martin-alcabala-275.md: perfiles del plano DCN de 1936 entre x 5210 y x 5460, de la esquina de Alcabala
// hacia el suroeste. [x, línea norte de la calle, línea sur] en píxeles del mosaico (0,5 m por píxel), por el medio de
// cada corrida de tinta. Falta x 5360: la «T» de «MARTIN» tapa la línea norte.
const PERFILES = [
  [5210, 9079.5, 9106.5],
  [5220, 9075.5, 9103.5],
  [5230, 9072, 9100.5],
  [5240, 9068.5, 9097],
  [5250, 9064.5, 9093],
  [5260, 9060.5, 9089.5],
  [5270, 9057.5, 9085.5],
  [5280, 9053.5, 9082],
  [5290, 9049.5, 9078.5],
  [5300, 9046, 9074.5],
  [5310, 9042.5, 9071],
  [5320, 9039, 9066.5],
  [5330, 9035, 9063.5],
  [5340, 9031.5, 9059.5],
  [5350, 9027.5, 9055.5],
  [5370, 9020, 9048.5],
  [5380, 9016, 9044.5],
  [5390, 9012.5, 9041],
  [5400, 9008.5, 9037.5],
  [5410, 9005, 9033.5],
  [5420, 9001, 9030.5],
  [5430, 8997.5, 9026.5],
  [5440, 8994, 9022.5],
  [5450, 8989.5, 9019],
  [5460, 8986.5, 9015.5],
]
const tramo = (id = 'san-martin') => salidas.find(([i]) => i === id)
const ejeEn = (eje, x) => {
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1],
      [c, d] = eje[i]
    if (x <= a && x >= c) return { y: b + ((d - b) * (x - a)) / (c - a), pendiente: (d - b) / (c - a) }
  }
  throw new Error(`x ${x} fuera del eje`)
}
const anchoNormal = (eje, [x, norte, sur]) => (sur - norte) * 0.5 * Math.cos(Math.atan(ejeEn(eje, x).pendiente))

test('la San Martín llega a la esquina de Alcabala, donde empieza su rótulo en 1936, con 13,5 m', () => {
  const [, nombre, año, ancho, eje] = tramo()
  expect([nombre, año, ancho]).toEqual(['Avenida San Martín', 1936, 13.5])
  expect(eje[0]).toEqual([5500, 8986])
  // Al este de x 5500 están la calle de Alcabala y las casas de la esquina: la franja no entra ahí.
  expect(Math.max(...eje.map(([x]) => x))).toBeLessThanOrEqual(5500)
})

test('cada perfil medido de línea a línea cabe en ±2 m del ancho y el eje va por el punto medio, a menos de 0,75 m', () => {
  const [, , , ancho, eje] = tramo()
  for (const p of PERFILES) {
    expect(Math.abs(anchoNormal(eje, p) - ancho), `x ${p[0]}`).toBeLessThanOrEqual(2)
    const desvio = (ejeEn(eje, p[0]).y - (p[1] + p[2]) / 2) * 0.5
    expect(Math.abs(desvio), `x ${p[0]}`).toBeLessThanOrEqual(0.75)
  }
})

test('en x 5200 empalma, sin escalón, con la franja de 12 m frente al Instituto Luis Razetti', () => {
  const eje = tramo()[4]
  expect(Math.min(...eje.map(([x]) => x))).toBe(5200)
  // docs/san-martin-plazoleta-275.md: en x 5200 las dos líneas quedan en 9083,5 y 9109,5.
  expect(eje.at(-1)).toEqual(tramo('san-martin-razetti')[4][0])
  expect(eje.at(-1)).toEqual([5200, 9096.5])
})

test('la marca de la avenida no promete 16 m en 1936', () => {
  const marca = MARCAS_AVENIDAS.find((m) => m.id === 'avenida-san-martin')
  expect(marca.nota).not.toMatch(/16 m/)
  expect(marca.nota).toMatch(/13,5 m/)
})

test('la ficha de la avenida en 1936 da los anchos medidos, no 16 m', () => {
  // La ficha manda sobre la nota de la marca en el panel (parrafosDe, src/fichas.js).
  const texto1936 = FICHAS_TRANSPORTE['avenida-san-martin'].textos.find(([epoca]) => epoca === 5)[1]
  expect(texto1936).not.toMatch(/16 metros/)
  expect(texto1936).toMatch(/13,5 metros/)
})

test('la franja sale en 1936, sigue en 1946 y se puede recorrer a pie', async () => {
  const hito = HITOS.find((h) => h.id === 'salida-san-martin')
  expect([hito.nace, hito.muere, hito.transitable]).toEqual([5, 0, true])
  const { tramos } = await registroDelProyecto()
  const registro = tramos.find((t) => t.id === 'salida:san-martin')
  expect(registro.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
    [1936, 13.5],
    [1946, 13.5],
  ])
})
