import { describe, it, expect } from 'vitest'
import { Frustum, Group, Matrix4, PerspectiveCamera, Scene } from 'three'
import { repartirHitosEnBaldosas } from '../../src/hitos/baldosas-hitos.js'
import { crearMallaHitos, epocasDeBaldosa } from '../../src/hitos/malla.js'
import { rangosVivos, seVeEntre } from '../../src/baldosas.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { materialDeSombraDe } from '../../src/acabado.js'
import { datosDeHitos } from '../../src/hitos-pedido.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const PLANO = { ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] }

/**
 * Una malla de hitos de prueba: triángulos de 4 m de lado y `alto` metros de alto, cada uno con su vida, su
 * distancia a la plaza y su ancla (por omisión, su primer vértice).
 */
function mallaDePrueba(triangulos) {
  const b = { posiciones: [], normales: [], colores: [], hitos: [], vidas: [], anclas: [], uvs: [], indices: [] }
  triangulos.forEach(({ x, z, alto = 10, nace = 0, muere = 0, ancla = [x, z] }, t) => {
    const dist = Math.hypot(x, z)
    for (const [dx, y, dz] of [[0, 0, 0], [4, alto, 0], [0, alto, 4]]) {
      b.posiciones.push(x + dx, y, z + dz)
      b.normales.push(0, 1, 0)
      b.colores.push(0.5, 0.5, 0.5)
      b.hitos.push(dist, t, 0, 0)
      b.vidas.push(nace, muere)
      b.anclas.push(...ancla, x + dx, z + dz)
      b.uvs.push(0, 0)
    }
    b.indices.push(t * 3, t * 3 + 1, t * 3 + 2)
  })
  const datos = {
    posiciones: new Float32Array(b.posiciones), normales: new Float32Array(b.normales), colores: new Float32Array(b.colores),
    hitos: new Float32Array(b.hitos), vidas: new Float32Array(b.vidas), anclas: new Float32Array(b.anclas),
    uvs: new Float32Array(b.uvs), indices: new Uint32Array(b.indices), rangos: [{ id: 'prueba', desde: 0, hasta: triangulos.length * 3 }],
  }
  const { indices: indicesPorBaldosa, baldosas } = repartirHitosEnBaldosas(datos)
  return { ...datos, indicesPorBaldosa, baldosas }
}

// junto a la plaza: uno de siempre, uno que muere en la 3, uno que nace en la 5 (1936); a 2 km al este, uno que
// nace en la 1 (1772) y toma su altura de un ancla en la plaza; a 2 km al oeste, uno de 1889
const PRUEBA = [
  { x: 10, z: 10 },
  { x: 30, z: 10, nace: 1, muere: 3 },
  { x: 50, z: 10, nace: 5 },
  { x: 2000, z: 100, nace: 1, ancla: [0, 0] },
  { x: -2000, z: 100, nace: 3, alto: 40 },
]
const datos = mallaDePrueba(PRUEBA)
const trianguloDe = (indices, k) => [...indices.subarray(k, k + 3)]
const trianguloNumero = (v) => Math.floor(v / 3) // en la malla de prueba, el triángulo t usa los vértices 3t…3t+2

/** Los triángulos de prueba que se mandan a dibujar de una baldosa con estos rangos de índices. */
function triangulosDe({ desde }, rangos, indices) {
  const ts = []
  for (const r of rangos) for (let k = r.desde; k < r.desde + r.cuantos; k += 3) ts.push(trianguloNumero(indices[desde + k]))
  return ts.sort()
}

describe('repartirHitosEnBaldosas', () => {
  it('cada triángulo va una sola vez, entero, a la baldosa de su centro; las de la plaza primero', () => {
    // la rejilla va corrida media baldosa: la 0,0 va de -256 a 256 m, con la plaza en el medio
    expect(repartirHitosEnBaldosas(mallaDePrueba([{ x: -250, z: -250 }, { x: 250, z: 250 }])).baldosas.map((b) => b.id)).toEqual(['0,0'])
    const { baldosas, indicesPorBaldosa } = datos
    expect(baldosas.map((b) => b.id)).toEqual(['0,0', '-4,0', '4,0']) // a la misma distancia, la del oeste primero
    expect(indicesPorBaldosa).toHaveLength(datos.indices.length)
    const porBaldosa = baldosas.map((b) => {
      const ts = []
      for (let k = b.desde; k < b.desde + b.cuantos; k += 3) ts.push(trianguloDe(indicesPorBaldosa, k))
      return ts.map((t) => trianguloNumero(t[0])).sort()
    })
    expect(porBaldosa).toEqual([[0, 1, 2], [4], [3]])
    // los triángulos llegan enteros: sus tres vértices, en el orden original
    for (let k = 0; k < indicesPorBaldosa.length; k += 3) {
      const [a, b, c] = trianguloDe(indicesPorBaldosa, k)
      expect([b - a, c - a]).toEqual([1, 2])
    }
    expect(baldosas.reduce((s, b) => s + b.cuantos, 0)).toBe(datos.indices.length)
  })

  it('por época, los tramos de cada baldosa dibujan exactamente los triángulos que viven en ella', () => {
    for (const b of datos.baldosas) {
      for (let e = 0; e <= 6; e++) {
        const vivos = PRUEBA.map((t, n) => n).filter((n) => {
          const { nace = 0, muere = 0 } = PRUEBA[n]
          return b.id === datos.baldosas.find((x) => triangulosDe(x, [{ desde: 0, cuantos: x.cuantos }], datos.indicesPorBaldosa).includes(n)).id
            && seVeEntre(nace, muere, e, e)
        })
        expect(triangulosDe(b, rangosVivos(b.tramos, e, e), datos.indicesPorBaldosa)).toEqual(vivos)
      }
    }
    // en 1772 la baldosa de la plaza dibuja dos de sus tres triángulos; en 1936, otros dos
    const plaza = datos.baldosas[0]
    expect(triangulosDe(plaza, rangosVivos(plaza.tramos, 1, 1), datos.indicesPorBaldosa)).toEqual([0, 1])
    expect(triangulosDe(plaza, rangosVivos(plaza.tramos, 5, 5), datos.indicesPorBaldosa)).toEqual([0, 2])
  })

  it('la esfera de cada baldosa envuelve sus vértices, del pie bajo el piso a lo más alto, y anota las anclas de fuera', () => {
    for (const b of datos.baldosas) {
      const { centro, radio } = b.esfera
      for (let k = b.desde; k < b.desde + b.cuantos; k++) {
        const v = datos.indicesPorBaldosa[k]
        const [x, y, z] = datos.posiciones.subarray(v * 3, v * 3 + 3)
        // acostado (y = 0), levantado (y), y con el pie medio metro bajo el piso
        for (const alto of [0, y + 0.12, -0.5]) expect(Math.hypot(x - centro[0], alto - centro[1], z - centro[2])).toBeLessThanOrEqual(radio + 1e-6)
      }
    }
    const [, oeste, este] = datos.baldosas
    expect(este.anclas).toEqual([[0, 0]]) // el hito de 1772 toma su altura de la plaza
    expect(oeste.anclas).toEqual([])
    expect(oeste.distancias[0]).toBeCloseTo(Math.hypot(2000, 100))
  })

  it('con los hitos de verdad: los tres vértices de cada triángulo tienen la misma vida, y no se pierde ninguno', { timeout: 60_000 }, () => {
    const reales = datosDeHitos(PLANO)
    const { vidas, indicesPorBaldosa, baldosas, indices } = reales
    let distintos = 0
    for (let k = 0; k < indices.length; k += 3) {
      const [a, b, c] = indices.subarray(k, k + 3)
      if (vidas[a * 2] !== vidas[b * 2] || vidas[a * 2] !== vidas[c * 2] || vidas[a * 2 + 1] !== vidas[b * 2 + 1] || vidas[a * 2 + 1] !== vidas[c * 2 + 1]) distintos++
    }
    expect(distintos).toBe(0)
    expect(baldosas.length).toBeGreaterThan(4)
    const contar = (arr) => { const m = new Map(); for (const v of arr) m.set(v, (m.get(v) ?? 0) + 1); return m }
    expect(contar(indicesPorBaldosa)).toEqual(contar(indices))
  })
})

describe('epocasDeBaldosa', () => {
  const ola = { de: 2, a: 5, ancho: 260 }
  it('antes de que llegue la ola, la de partida; ya pasada, la de llegada; mientras pasa, las dos', () => {
    expect(epocasDeBaldosa({ ...ola, ola: 0 }, 100, 300)).toEqual([2, 2])
    expect(epocasDeBaldosa({ ...ola, ola: 9000 }, 100, 300)).toEqual([5, 5])
    expect(epocasDeBaldosa({ ...ola, ola: 200 }, 100, 300)).toEqual([2, 5])
    expect(epocasDeBaldosa({ ...ola, ola: 560 }, 100, 300)).toEqual([5, 5])
    expect(epocasDeBaldosa({ ...ola, ola: 559 }, 100, 300)).toEqual([2, 5])
  })
})

describe('crearMallaHitos', () => {
  const ciudad = () => crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null }).U
  const enEpoca = (U, e) => { U.uEpocaDe.value = U.uEpocaA.value = e; U.uOlaEpoca.value = 9000 }
  // lo que three.js manda a dibujar desde una cámara: las mallas visibles cuya esfera entra en la vista, sus grupos
  function dibujados(hitos, camara) {
    const escena = new Scene().add(hitos)
    escena.updateMatrixWorld()
    camara.updateMatrixWorld()
    const vista = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse))
    let triangulos = 0
    for (const m of hitos.children) {
      if (!m.visible || (m.frustumCulled && !vista.intersectsObject(m))) continue
      for (const g of m.geometry.groups) triangulos += g.count / 3
    }
    escena.remove(hitos)
    return triangulos
  }
  const camaraHacia = (x, z) => {
    const c = new PerspectiveCamera(40, 1, 1, 5000)
    c.position.set(x, 300, z + 300)
    c.lookAt(x, 0, z)
    return c
  }

  it('un grupo «hitos» con una malla por baldosa, que comparten los atributos y el material, y tiran sombra', () => {
    const U = ciudad()
    const hitos = crearMallaHitos({ datos, U })
    expect(hitos).toBeInstanceOf(Group)
    expect(hitos.name).toBe('hitos')
    expect(hitos.children).toHaveLength(3)
    expect(hitos.userData.rangos).toBe(datos.rangos)
    expect(hitos.castShadow).toBe(true) // como una malla: quien busca lo que tira sombra lo encuentra (acabado.spec.js)
    expect(hitos.customDepthMaterial).toBe(hitos.children[0].customDepthMaterial)
    for (const m of hitos.children) {
      expect(m.frustumCulled).toBe(true)
      expect(m.material).toEqual([hitos.material])
      expect(m.castShadow).toBe(true)
      expect(materialDeSombraDe(m)).toEqual([m.customDepthMaterial])
      for (const [nombre, a] of Object.entries(hitos.geometry.attributes)) expect(m.geometry.attributes[nombre]).toBe(a)
      expect(m.geometry.boundingSphere.radius).toBeGreaterThan(0)
    }
    // la malla entera, con los índices en el orden de los hitos, para quien lea un hito suelto (los tests E2E)
    expect(hitos.geometry.index.array).toBe(datos.indices)
    for (const k of ['uOla', 'uColor', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca', 'tRelieve']) expect(hitos.material.uniforms[k]).toBe(U[k])
  })

  it('con soltar, la malla entera no guarda los índices y las baldosas sueltan los suyos salvo lo que se conserva', () => {
    const hitos = crearMallaHitos({ datos: mallaDePrueba(PRUEBA), U: ciudad(), soltar: true, conservar: ['aVida'] })
    expect(hitos.geometry.index).toBeNull()
    const [m] = hitos.children
    m.geometry.index.onUploadCallback.call(m.geometry.index)
    m.geometry.attributes.position.onUploadCallback.call(m.geometry.attributes.position)
    expect(m.geometry.index.array).toBeNull()
    expect(m.geometry.attributes.position.array).toBeNull()
    m.geometry.attributes.aVida.onUploadCallback.call(m.geometry.attributes.aVida)
    expect(m.geometry.attributes.aVida.array).not.toBeNull()
  })

  it('sigue a los uniforms de las épocas al dibujar, sin que nadie se lo pida', () => {
    const U = ciudad()
    const hitos = crearMallaHitos({ datos, U })
    const lejos = new PerspectiveCamera(40, 1, 1, 50000)
    lejos.position.set(0, 9000, 1)
    lejos.lookAt(0, 0, 0)
    enEpoca(U, 0)
    expect(dibujados(hitos, lejos)).toBe(1) // en 1578, solo el de siempre
    enEpoca(U, 1)
    expect(dibujados(hitos, lejos)).toBe(3)
    enEpoca(U, 5)
    expect(dibujados(hitos, lejos)).toBe(4)
    expect(hitos.cuenta).toEqual({ baldosas: 3, indices: 15, vivos: 12 })
    // con la ola a medio camino entre 1772 y 1936, en la plaza ya rige 1936 y al este todavía 1772: las dos
    U.uEpocaDe.value = 1; U.uEpocaA.value = 5; U.uOlaEpoca.value = 700
    expect(dibujados(hitos, lejos)).toBe(3) // en la plaza el de siempre y el de 1936; al este, el de 1772
  })

  it('fuera de la vista no se dibuja: mirando la plaza, ni el este ni el oeste', () => {
    const U = ciudad()
    const hitos = crearMallaHitos({ datos, U })
    enEpoca(U, 5)
    const todo = new PerspectiveCamera(40, 1, 1, 50000)
    todo.position.set(0, 9000, 1)
    todo.lookAt(0, 0, 0)
    expect(dibujados(hitos, todo)).toBe(4)
    expect(dibujados(hitos, camaraHacia(30, 10))).toBe(2)
    expect(dibujados(hitos, camaraHacia(2000, 100))).toBe(1)
    expect(dibujados(hitos, camaraHacia(0, -3000))).toBe(0)
  })

  it('apoyada en el relieve, la esfera sube con el terreno bajo la baldosa y en las anclas de fuera', () => {
    const U = ciudad()
    const hitos = crearMallaHitos({ datos, U })
    const este = hitos.children[2]
    const antes = este.geometry.boundingSphere.clone()
    // el terreno sube 300 m solo en la plaza, de donde el hito del este toma su altura
    hitos.ponerRelieve((x, z) => (Math.hypot(x, z) < 100 ? 300 : 0))
    const despues = este.geometry.boundingSphere
    expect(despues.center.y - despues.radius).toBeLessThanOrEqual(antes.center.y - antes.radius)
    expect(despues.center.y + despues.radius).toBeGreaterThanOrEqual(300 + 10)
    // y si el relieve llega antes que los hitos, la esfera ya nace apoyada
    const lisa = crearMallaHitos({ datos, U }).children[0].geometry.boundingSphere
    const apoyada = crearMallaHitos({ datos, U, alturaEn: () => 50 }).children[0].geometry.boundingSphere
    expect(apoyada.center.y + apoyada.radius).toBeGreaterThanOrEqual(lisa.center.y + lisa.radius + 50)
  })
  it('subirUna sube de a una las baldosas que nunca se dibujaron, sin las que ya se vieron', () => {
    const hitos = crearMallaHitos({ datos, U: ciudad() })
    const dibujos = []
    const renderer = {
      destino: 'pantalla',
      getRenderTarget: () => renderer.destino,
      setRenderTarget: (d) => { renderer.destino = d },
      render(escena) { const [m] = escena.children; dibujos.push({ geometria: m.geometry, rango: { ...m.geometry.drawRange }, aPantalla: renderer.destino === 'pantalla' }) },
    }
    hitos.children[1].onAfterRender() // la del oeste ya se dibujó en la escena
    expect(hitos.subirUna(renderer)).toBe(true)
    expect(hitos.subirUna(renderer)).toBe(true)
    expect(hitos.subirUna(renderer)).toBe(false)
    expect(dibujos).toEqual([0, 2].map((k) => ({ geometria: hitos.children[k].geometry, rango: { start: 0, count: 3 }, aPantalla: false })))
    expect(renderer.destino).toBe('pantalla')
    for (const m of hitos.children) expect(m.geometry.drawRange.count).toBe(Infinity)
  })
})
