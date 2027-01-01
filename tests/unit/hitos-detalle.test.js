import { HITOS } from '../../src/hitos/datos/index.js'
import { describe, test, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { nivelDeBaldosa, centroDeBaldosa, crearDetalleDeHitos, prepararLote, DETALLE_HITOS } from '../../src/hitos/detalle.js'
import { crearMallaHitos } from '../../src/hitos/malla.js'
import { repartirHitosEnBaldosas } from '../../src/hitos/baldosas-hitos.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearBloqueSilencio } from '../../src/hitos/el-silencio-modelo.js'
import { PLANTAS_SILENCIO } from '../../src/hitos/datos/el-silencio-plantas.js'
import { datosDeHitos } from '../../src/hitos-pedido.js'
import { LADO_BALDOSA_M } from '../../src/baldosas.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const PLANO = { ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] }
const LARGO_MS = 60000 // construir El Silencio entero tarda segundos

const triangulosDe = (grupo) => {
  let n = 0
  grupo.updateMatrixWorld(true)
  grupo.traverse((o) => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 })
  return n
}

describe('nivelDeBaldosa: cerca o lejos, con histéresis (#614, 1.3)', () => {
  const umbral = { cerca: 900, lejos: 1000 }

  test('de cerca, el detalle entero; de lejos, el reducido', () => {
    expect(nivelDeBaldosa(100, null, umbral)).toBe('cerca')
    expect(nivelDeBaldosa(5000, null, umbral)).toBe('lejos')
  })

  test('entre los dos umbrales se queda como estaba: no parpadea al cruzar', () => {
    expect(nivelDeBaldosa(950, 'cerca', umbral)).toBe('cerca')
    expect(nivelDeBaldosa(950, 'lejos', umbral)).toBe('lejos')
  })

  test('entre los dos umbrales y sin nivel anterior, el reducido', () => {
    expect(nivelDeBaldosa(950, null, umbral)).toBe('lejos')
  })

  test('pasado cada umbral, cambia', () => {
    expect(nivelDeBaldosa(1001, 'cerca', umbral)).toBe('lejos')
    expect(nivelDeBaldosa(899, 'lejos', umbral)).toBe('cerca')
  })

  test('los umbrales del sitio dejan una franja de histéresis, y en liviano el detalle entero llega menos lejos', () => {
    expect(DETALLE_HITOS.completo.lejos).toBeGreaterThan(DETALLE_HITOS.completo.cerca)
    expect(DETALLE_HITOS.liviano.lejos).toBeGreaterThan(DETALLE_HITOS.liviano.cerca)
    expect(DETALLE_HITOS.liviano.lejos).toBeLessThan(DETALLE_HITOS.completo.cerca)
  })
})

describe('centroDeBaldosa', () => {
  test('la baldosa «i,j» está centrada en (i, j) × el lado: la rejilla va corrida media baldosa', () => {
    expect(centroDeBaldosa('0,0')).toEqual([0, 0])
    expect(centroDeBaldosa('-2,3')).toEqual([-2 * LADO_BALDOSA_M, 3 * LADO_BALDOSA_M])
  })
})

describe('el bloque de El Silencio de lejos', () => {
  test('tiene menos de un cuarto de los triángulos del entero', () => {
    // Arrange
    const planta = PLANTAS_SILENCIO[1]

    // Act
    const [entero, lejos] = [triangulosDe(crearBloqueSilencio(planta)), triangulosDe(crearBloqueSilencio(planta, { lejos: true }))]

    // Assert
    expect(lejos).toBeGreaterThan(0)
    expect(lejos).toBeLessThan(entero / 4)
  })

  test('ocupa el mismo lugar: la misma planta y la misma altura, salvo lo que sobresalían balcones y columnas', async () => {
    const { Box3 } = await import('three')
    const caja = (g) => { g.updateMatrixWorld(true); return new Box3().setFromObject(g) }
    const [a, b] = [caja(crearBloqueSilencio(PLANTAS_SILENCIO[3])), caja(crearBloqueSilencio(PLANTAS_SILENCIO[3], { lejos: true }))]
    expect(b.max.y).toBeCloseTo(a.max.y, 1)
    expect(b.min.y).toBeCloseTo(a.min.y, 1)
    for (const eje of ['x', 'z']) {
      expect(Math.abs(b.min[eje] - a.min[eje])).toBeLessThan(1.6)
      expect(Math.abs(b.max[eje] - a.max[eje])).toBeLessThan(1.6)
    }
  })
})

describe('los hitos de 1946 en nivel lejano', () => {
  test('pesan menos de un tercio y son los mismos hitos, en el mismo orden', () => {
    // Act
    const entero = datosDeHitos(PLANO, true)
    const lejos = datosDeHitos(PLANO, true, 'lejos')

    // Assert
    expect(lejos.rangos.map((r) => r.id)).toEqual(entero.rangos.map((r) => r.id))
    expect(lejos.indices.length).toBeLessThan(entero.indices.length / 3)
    expect(lejos.baldosas.length).toBeGreaterThan(0)
  }, LARGO_MS)

  test('los demás hitos no cambian con el nivel: solo se reduce lo que sabe reducirse', () => {
    const sedesReducibles = new Set(HITOS.filter(h => h.partes.some(p => p.tipo === 'sedeHistorica')).map(h => h.id))
    const sinReduccion = (d) => d.rangos.filter((r) => !r.id.startsWith('silencio-') && !sedesReducibles.has(r.id)).map((r) => [r.id, r.hasta - r.desde])
    expect(sinReduccion(datosDeHitos(PLANO, true, 'lejos'))).toEqual(sinReduccion(datosDeHitos(PLANO, true)))
  }, LARGO_MS)
})

describe('crearDetalleDeHitos: qué juego de baldosas se dibuja', () => {
  /** Un triángulo por punto, como hito: alcanza para tener baldosas. */
  function datosDePrueba(puntos) {
    const b = { posiciones: [], normales: [], colores: [], hitos: [], vidas: [], anclas: [], uvs: [], indices: [] }
    puntos.forEach(([x, z], t) => {
      for (const [dx, y, dz] of [[0, 0, 0], [4, 10, 0], [0, 10, 4]]) {
        b.posiciones.push(x + dx, y, z + dz); b.normales.push(0, 1, 0); b.colores.push(0.5, 0.5, 0.5)
        b.hitos.push(Math.hypot(x, z), t, 0, 0); b.vidas.push(0, 0); b.anclas.push(x, z, x + dx, z + dz); b.uvs.push(0, 0)
      }
      b.indices.push(t * 3, t * 3 + 1, t * 3 + 2)
    })
    const datos = {
      posiciones: new Float32Array(b.posiciones), normales: new Float32Array(b.normales), colores: new Float32Array(b.colores),
      hitos: new Float32Array(b.hitos), vidas: new Float32Array(b.vidas), anclas: new Float32Array(b.anclas),
      uvs: new Float32Array(b.uvs), indices: new Uint32Array(b.indices), rangos: [{ id: 'prueba', desde: 0, hasta: puntos.length * 3 }],
    }
    const { indices: indicesPorBaldosa, baldosas } = repartirHitosEnBaldosas(datos)
    return { ...datos, indicesPorBaldosa, baldosas }
  }
  const PUNTOS = [[10, 10], [3000, 10]] // dos baldosas, a 3 km una de otra
  function armar() {
    const { U } = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })
    const [cerca, lejos] = [crearMallaHitos({ datos: datosDePrueba(PUNTOS), U }), crearMallaHitos({ datos: datosDePrueba(PUNTOS), U })]
    return { U, cerca, lejos, detalle: crearDetalleDeHitos({ cerca, lejos }) }
  }
  const camaraEn = (x, y, z) => { const c = new PerspectiveCamera(); c.position.set(x, y, z); c.updateMatrixWorld(); return c }
  const visibles = (grupo) => grupo.baldosas.filter((b) => b.malla.visible).map((b) => b.id)
  const idDe = ([x, z]) => `${Math.floor(x / LADO_BALDOSA_M + 0.5)},${Math.floor(z / LADO_BALDOSA_M + 0.5)}`

  test('el panorama reúne el juego reducido sin duplicar índices ni perder el detalle al acercarse', () => {
    const { U } = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })
    const puntos = [[10, 10], [700, 10], [1300, 10]]
    const cerca = crearMallaHitos({ datos: datosDePrueba(puntos), U })
    const lejos = crearMallaHitos({ datos: datosDePrueba(puntos), U, agrupar: prepararLote, soltar: true })
    const detalle = crearDetalleDeHitos({ cerca, lejos })
    const panorama = camaraEn(0, 7000, 10)
    panorama.far = 20000
    panorama.updateProjectionMatrix()
    panorama.lookAt(0, 0, 0)
    panorama.updateMatrixWorld()
    const mallas = () => lejos.children.filter(m => m.visible)
    const estado = () => mallas().map(m => m.geometry.groups.map(g => [g.start, g.count]))

    detalle.actualizar(panorama)
    expect(estado()).toEqual([[[0, 9]]])
    expect(lejos.cuenta).toEqual({ baldosas: 3, indices: 9, vivos: 9 })
    expect(new Set(lejos.children.map(m => m.geometry.index)).size).toBe(1)
    expect(detalle.actualizar(panorama)).toBe(false)
    expect(mallas()[0].castShadow).toBe(true)
    mallas()[0].onAfterRender()
    expect(lejos.subirUna()).toBe(false)
    const lateral = panorama.clone()
    lateral.lookAt(0, 7000, -10)
    lateral.updateMatrixWorld()
    expect(detalle.actualizar(lateral)).toBe(true)
    expect(estado()).toEqual([[[0, 3]], [[3, 3]], [[6, 3]]])
    lejos.ponerRelieve(() => 150)
    expect(lejos.lote.geometry.boundingSphere.containsPoint(lejos.baldosas[0].malla.geometry.boundingSphere.center)).toBe(true)
    detalle.actualizar(panorama)
    expect(estado()).toEqual([[[0, 9]]])

    detalle.actualizar(camaraEn(10, 100, 10))
    expect(visibles(cerca)).toEqual(['0,0', '1,0'])
    expect(estado()).toEqual([[[6, 3]]])
    expect(lejos.cuenta.vivos).toBe(3)
    detalle.actualizar(panorama)
    expect(estado()).toEqual([[[0, 9]]])
    U.uEpocaDe.value = U.uEpocaA.value = 6
    lejos.baldosas[1].tramos[0].muere = 6
    lejos.ponerEpocas()
    detalle.actualizar(panorama)
    expect(estado()).toEqual([[[0, 3]], [[6, 3]]])
    expect(lejos.cuenta.vivos).toBe(6)
  })

  test('cada baldosa se dibuja de un solo juego: el entero cerca de la cámara y el reducido lejos', () => {
    // Arrange
    const { cerca, lejos, detalle } = armar()

    // Act: la cámara, sobre la primera baldosa
    detalle.actualizar(camaraEn(10, 100, 10))

    // Assert
    expect(visibles(cerca)).toEqual([idDe(PUNTOS[0])])
    expect(visibles(lejos)).toEqual([idDe(PUNTOS[1])])
  })

  test('desde muy lejos, todo reducido; avisa si cambió algo y calla si no', () => {
    const { cerca, lejos, detalle } = armar()
    expect(detalle.actualizar(camaraEn(10, 100, 10))).toBe(true)
    expect(detalle.actualizar(camaraEn(12, 100, 10))).toBe(false)
    expect(detalle.actualizar(camaraEn(10, 9000, 10))).toBe(true)
    expect(visibles(cerca)).toEqual([])
    expect(visibles(lejos)).toHaveLength(2)
  })

  test('el cambio de época no vuelve a prender la baldosa del juego que no toca', () => {
    // Arrange
    const { U, cerca, lejos, detalle } = armar()
    detalle.actualizar(camaraEn(10, 9000, 10))

    // Act: otra época; las mallas rehacen sus tramos
    U.uEpocaDe.value = U.uEpocaA.value = 3
    cerca.ponerEpocas(); lejos.ponerEpocas()

    // Assert
    expect(visibles(cerca)).toEqual([])
    expect(visibles(lejos)).toHaveLength(2)
  })

  test('una baldosa que solo existe en el juego entero se dibuja siempre con él', () => {
    const { U } = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })
    const cerca = crearMallaHitos({ datos: datosDePrueba(PUNTOS), U })
    const lejos = crearMallaHitos({ datos: datosDePrueba([PUNTOS[0]]), U })
    crearDetalleDeHitos({ cerca, lejos }).actualizar(camaraEn(10, 9000, 10))
    expect(visibles(cerca)).toEqual([idDe(PUNTOS[1])])
    expect(visibles(lejos)).toEqual([idDe(PUNTOS[0])])
  })

  test('antesDeDibujar pone el detalle con la cámara con la que se dibuja: quien dibuja la escena a mano (un test, una captura) ve el juego que toca', () => {
    // Arrange: el detalle quedó puesto para una cámara lejana
    const { cerca, lejos, detalle } = armar()
    detalle.actualizar(camaraEn(10, 9000, 10))
    const principal = camaraEn(10, 100, 10)
    const gancho = detalle.antesDeDibujar(principal)

    // Act
    gancho(null, null, principal)

    // Assert
    expect(visibles(cerca)).toEqual([idDe(PUNTOS[0])])
    expect(visibles(lejos)).toEqual([idDe(PUNTOS[1])])
  })

  test('antesDeDibujar no mira otras cámaras: la del sol no cambia el detalle', () => {
    const { cerca, detalle } = armar()
    const principal = camaraEn(10, 9000, 10)
    detalle.actualizar(principal)
    detalle.antesDeDibujar(principal)(null, null, camaraEn(10, 100, 10))
    expect(visibles(cerca)).toEqual([])
  })

  test('en liviano el entero llega menos lejos', () => {
    const { U } = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })
    const [cerca, lejos] = [crearMallaHitos({ datos: datosDePrueba(PUNTOS), U }), crearMallaHitos({ datos: datosDePrueba(PUNTOS), U })]
    const d = (DETALLE_HITOS.liviano.lejos + DETALLE_HITOS.completo.cerca) / 2 + LADO_BALDOSA_M * Math.SQRT1_2
    crearDetalleDeHitos({ cerca, lejos, liviano: true }).actualizar(camaraEn(10, d, 10))
    expect(visibles(cerca)).toEqual([])
  })
})
