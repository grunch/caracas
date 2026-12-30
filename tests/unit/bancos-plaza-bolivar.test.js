import { describe, expect, it } from 'vitest'
import { Box3, Group, Matrix4, Vector3 } from 'three'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'
import { mobiliario, zonas } from '../../src/graficos/comercios.js'
import { matrizDeMarco } from '../../src/hitos/lienzo.js'
import { figuras } from '../../src/graficos/figuras.js'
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

// Primer muslo y tibia de la figura en reposo, incluidos los cambios de talla.
// Los huesos son cilindros unitarios con el eje longitudinal en Y.
function pierna(k) {
  const grupo = new Group()
  const escena = figuras(grupo)
  escena.iniciar()
  escena.actor({ tipo: 'persona', k }, 4, 0, 0, 0, 0, 0, 0, 0)
  escena.terminar()
  const huesos = grupo.children.find(m => m.geometry.type === 'CylinderGeometry')
  const matriz = new Matrix4()
  const extremo = (i, y) => {
    huesos.getMatrixAt(i, matriz)
    return new Vector3(0, y, 0).applyMatrix4(matriz)
  }
  const cadera = extremo(0, -.5), rodilla = extremo(0, .5), tobillo = extremo(1, .5)
  return { muslo: cadera.distanceTo(rodilla), tibia: rodilla.distanceTo(tobillo), alturaTobillo: tobillo.y }
}

describe('uso del banco en el marco de la plaza', () => {
  it('no hay asientos antes del jardín', async () => {
    const { anclajesDeBanco } = await import('../../src/hitos/datos/plaza-bolivar.js')
    for (const [e, año] of [[1,1772],[2,1843]]) {
      expect(bancosDibujados(año)).toHaveLength(0)
      expect(anclajesDeBanco(e)).toEqual([])
    }
  })
  it('cada plaza para sentarse mira al pasillo y apoya los pies en el piso', async () => {
    const { anclajesDeBanco } = await import('../../src/hitos/datos/plaza-bolivar.js')
    const { plazaBolivar } = await import('../../src/hitos/datos/plaza-bolivar.js')
    const tallas = [pierna(0), pierna(4)]
    for (const epoca of [3,4,5,6]) {
      const jardin = plazaBolivar.partes.find(p => p.capa === 'jardin' && p.nace <= epoca && (!p.muere || epoca < p.muere))
      const bancos = bancosDibujados(jardin.anio)
      expect(bancos).toHaveLength(8)
      const plazas = anclajesDeBanco(epoca)
      expect(plazas).toHaveLength(24)
      expect(new Set(plazas.map(p => p.id)).size).toBe(24)
      for (const { asiento, caja, atras } of bancos) {
        const alto = asiento[0].caja.max.y
        expect(alto).toBeCloseTo(.45, 5)
        const aqui = plazas.filter(p => caja.containsPoint(new Vector3(...p.asiento)))
        expect(aqui).toHaveLength(3)
        for (const p of aqui) {
          const [x,y,z] = p.asiento
          expect(y).toBeCloseTo(alto, 5)
          expect(Math.sin(p.giro)).toBeCloseTo(-atras.x)
          expect(Math.cos(p.giro)).toBeCloseTo(-atras.z)
          expect(sobreJardinera([p.acceso[0], p.acceso[2]])).toBe(false)
          expect(caja.containsPoint(new Vector3(...p.acceso))).toBe(false)
          for (const { muslo, tibia, alturaTobillo } of tallas) {
            // Sentado con la tibia vertical y el pie apoyado. El muslo se
            // inclina lo necesario para alcanzar la rodilla sin estirarse.
            const cadera = new Vector3(x, y + .08 * alturaTobillo / .09, z)
            const altoRodilla = alturaTobillo + tibia
            const desnivel = cadera.y - altoRodilla
            expect(Math.abs(desnivel)).toBeLessThan(muslo)
            const avance = Math.sqrt(muslo ** 2 - desnivel ** 2)
            const rodilla = cadera.clone().addScaledVector(atras, -avance).setY(altoRodilla)
            const tobillo = rodilla.clone().setY(alturaTobillo)
            expect(tobillo.distanceTo(rodilla)).toBeCloseTo(tibia, 6)
            expect(cadera.distanceTo(rodilla)).toBeCloseTo(muslo, 6)
            // La pierna pasa por delante del asiento en toda su altura.
            expect(caja.containsPoint(rodilla.clone().setY(alto - .01))).toBe(false)
            expect(sobreJardinera([tobillo.x, tobillo.z])).toBe(false)
          }
        }
      }
    }
  })
})

it('los dieciséis soportes entran por debajo del respaldo sin atravesar ninguna cara visible', () => {
  const { capas } = crearPlazaBolivar({ anio: 1911, nivelDetalle: 'ciudad' })
  let total = 0
  for (const banco of capas.mobiliario.children) {
    const tabla = banco.children.find(o => o.material?.userData.superficie === 'liston' && o.position.y > .6)
    if (!tabla) continue
    const caja = new Box3().setFromObject(tabla)
    // El espacio local del banco es el mismo cualquiera que sea su giro en la plaza.
    for (const pieza of banco.children) {
      if (pieza.material?.userData.superficie !== 'hierro' || pieza.position.y < .5) continue
      pieza.updateMatrix()
      const {position} = pieza.geometry.attributes
      const v = new Vector3()
      let altura = 0
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position,i).applyMatrix4(pieza.matrix)
        altura = Math.max(altura, v.y)
        if (v.y >= caja.min.y) expect(caja.containsPoint(v)).toBe(true)
      }
      // En un cilindro los anillos extremos pueden quedar por dentro,
      // pero la generatriz inclinada puede haber cortado antes el frente.
      const indices = pieza.geometry.index
      const w = new Vector3()
      for (let i=0; i<indices.count; i++) {
        const j = i%3 === 2 ? i-2 : i+1
        v.fromBufferAttribute(position,indices.getX(i)).applyMatrix4(pieza.matrix)
        w.fromBufferAttribute(position,indices.getX(j)).applyMatrix4(pieza.matrix)
        if ((v.y < caja.min.y) === (w.y < caja.min.y)) continue
        v.lerp(w,(caja.min.y-v.y)/(w.y-v.y))
        expect(v.z).toBeGreaterThan(caja.min.z)
        expect(v.z).toBeLessThan(caja.max.z)
      }
      expect(altura).toBeGreaterThan(caja.min.y + .02)
      total++
    }
  }
  expect(total).toBe(16)
})
