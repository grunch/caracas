import { describe, expect, it } from 'vitest'
import { Box3, Vector3 } from 'three'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'
import { mobiliario, zonas } from '../../src/graficos/comercios.js'
import { matrizDeMarco } from '../../src/hitos/lienzo.js'
import { reparto } from '../../src/graficos/habitantes.js'
import { crearCoords } from '../../src/coords.js'

// Las ocho jardineras del modelo: dos triángulos por cuadrante, con un bordillo de 0,16 m de radio sobre el borde.
const TRIANGULOS = [[[6, 13], [6, 35], [29, 35]], [[14, 6], [36, 6], [36, 28]]]
const JARDINERAS = [-1, 1].flatMap(sx => [-1, 1].flatMap(sz => TRIANGULOS.map(t => t.map(([x, z]) => [sx * x, sz * z]))))
const BORDILLO = 0.16
const LARGO = 3
const PISO = 0.25 // m: el acabado de la terraza, sobre el que se apoya el modelo (src/hitos/plaza-bolivar.js)

const lados = (t) => t.map((a, i) => [a, t[(i + 1) % 3]])
const dentro = ([x, z], t) => {
  const signos = lados(t).map(([a, b]) => Math.sign((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])))
  return signos.every(s => s === signos[0])
}
const alBorde = ([x, z], t) => Math.min(...lados(t).map(([a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  const u = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)))
  return Math.hypot(x - a[0] - u * d[0], z - a[1] - u * d[1])
}))
const sobreJardinera = (p) => JARDINERAS.some(t => dentro(p, t))

/** Los bancos tal como quedan dibujados: cada respaldo con los cuatro listones de su asiento. */
function bancosDibujados(anio) {
  const { plaza, capas } = crearPlazaBolivar({ anio, nivelDetalle: 'ciudad' })
  plaza.updateMatrixWorld(true)
  const tablas = []
  capas.mobiliario.traverse(o => {
    const { width, height } = o.geometry?.parameters ?? {}
    if (o.geometry?.type === 'BoxGeometry' && width === LARGO) tablas.push({ height, caja: new Box3().setFromObject(o) })
  })
  const centro = (t) => t.caja.getCenter(new Vector3())
  const listones = tablas.filter(t => t.height < 0.2)
  return tablas.filter(t => t.height > 0.2).map(respaldo => {
    const r = centro(respaldo)
    const asiento = listones.filter(l => Math.hypot(centro(l).x - r.x, centro(l).z - r.z) < 1)
    const s = asiento.reduce((v, l) => v.add(centro(l)), new Vector3()).divideScalar(asiento.length)
    const atras = new Vector3(r.x - s.x, 0, r.z - s.z).normalize()
    const caja = asiento.reduce((c, l) => c.union(l.caja), respaldo.caja.clone())
    return { asiento, caja, centro: s, atras, largo: new Vector3(-atras.z, 0, atras.x) }
  })
}

describe('bancos de la Plaza Bolívar', () => {
  for (const anio of [1889, 1911, 1936]) {
    it(`${anio}: los ocho dan la espalda a su jardinera y miran al paseo`, () => {
      const bancos = bancosDibujados(anio)
      expect(bancos).toHaveLength(8)
      for (const { asiento, centro, atras, largo } of bancos) {
        expect(asiento).toHaveLength(4)
        // en las dos puntas y en el medio: así un banco atravesado o que asoma por la esquina tampoco pasa
        for (const u of [-LARGO / 2, 0, LARGO / 2]) {
          const a = (d) => [centro.x + largo.x * u + atras.x * d, centro.z + largo.z * u + atras.z * d]
          expect(sobreJardinera(a(1.2)), `detrás de (${a(0)})`).toBe(true)
          expect(sobreJardinera(a(-1.2)), `delante de (${a(0)})`).toBe(false)
        }
      }
    })
    it(`${anio}: ninguno pisa el bordillo ni las plantas`, () => {
      for (const { caja } of bancosDibujados(anio)) {
        for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
          const p = [caja.min.x + (caja.max.x - caja.min.x) * i / 10, caja.min.z + (caja.max.z - caja.min.z) * j / 10]
          expect(sobreJardinera(p), `(${p})`).toBe(false)
          expect(Math.min(...JARDINERAS.map(t => alBorde(p, t))), `(${p})`).toBeGreaterThan(BORDILLO)
        }
      }
    })
  }

  it('los apoyabrazos que se agregan a pie salen del asiento de cada banco, dos por banco', () => {
    const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
    const [zona] = zonas
    const aPlaza = matrizDeMarco(coords.aMundo(zona.x, zona.y), zona.eje).invert()
    const { posiciones } = mobiliario(coords, zona, 5)
    const v = new Vector3()
    const brazos = []
    for (let i = 0; i < posiciones.length; i += 3) {
      v.fromArray(posiciones, i).applyMatrix4(aPlaza)
      const enFarol = [-8, 8].some(x => [-37, -8, 8, 37].some(z => Math.hypot(v.x - x, v.z - z) < 1.6))
      if (!enFarol) brazos.push(v.clone())
    }
    expect(brazos.length).toBeGreaterThan(0)
    const holgura = 0.06 // m: el grueso de la barra
    const repartidos = bancosDibujados(1936).map(({ asiento, caja, centro, largo }) => {
      const suyos = brazos.filter(b => b.x > caja.min.x - holgura && b.x < caja.max.x + holgura
        && b.z > caja.min.z - holgura && b.z < caja.max.z + holgura)
      return [-1, 1].map(s => {
        const brazo = suyos.filter(b => s * ((b.x - centro.x) * largo.x + (b.z - centro.z) * largo.z) > 1)
        const alturas = brazo.map(b => b.y - PISO)
        // arranca dentro del grueso del asiento y termina por encima de él, sin pasar del respaldo
        expect(Math.min(...alturas)).toBeGreaterThan(asiento[0].caja.min.y)
        expect(Math.min(...alturas)).toBeLessThan(asiento[0].caja.max.y)
        expect(Math.max(...alturas)).toBeGreaterThan(asiento[0].caja.max.y + 0.15)
        expect(Math.max(...alturas)).toBeLessThan(caja.max.y)
        return brazo.length
      })
    })
    expect(repartidos.flat().reduce((a, b) => a + b)).toBe(brazos.length)
    expect(new Set(repartidos.flat())).toEqual(new Set([brazos.length / 16]))
  })

  it('nadie queda de pie ni camina por encima de un banco', () => {
    const gente = reparto(5).filter(a => !a.estacion)
    for (const { caja } of bancosDibujados(1936)) for (const a of gente) for (let s = 0; s <= a.largo; s += 0.25) {
      const p = new Vector3(a.x + s * Math.sin(a.giro), 0.65, a.z + s * Math.cos(a.giro))
      expect(caja.distanceToPoint(p.setY(caja.min.y)), `(${p.x}, ${p.z})`).toBeGreaterThan(0.3)
    }
  })
})
