import { describe, test, expect } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, ShaderMaterial, Vector3 } from 'three'
import { repartoDeSombra, crearReparto, mismaFirma, geometriaDeSombraDe, crearAcabado, ojoDeSombraCorta, PASO_OJO_SOMBRA_CORTA_M } from '../../src/acabado.js'
import { crearAvion } from '../../src/volar-modo.js'
import { crearArboles } from '../../src/arboles.js'
import { crearCoords } from '../../src/coords.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { ALCANCE_SOMBRA_ARBOLES_LIVIANO_M } from '../../src/luz.js'

const malla = ({ tira = true, profundidad = true } = {}) => {
  const m = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial())
  m.castShadow = tira
  if (profundidad) m.customDepthMaterial = new ShaderMaterial()
  return m
}

describe('repartoDeSombra', () => {
  test('una malla suelta con castShadow y material de profundidad tira; lo demás visible se oculta en la pasada', () => {
    // Arrange
    const casas = malla()
    const suelo = malla({ tira: false })
    const oculto = malla()
    oculto.visible = false
    // Act
    const { tiran, ocultos } = repartoDeSombra([casas, suelo, oculto])
    // Assert
    expect(tiran).toEqual([casas])
    expect(ocultos).toEqual([suelo])
  })

  test('un grupo (la avioneta) tira con sus piezas; las piezas sin material de profundidad se ocultan', () => {
    // Arrange
    const ala = malla()
    const adorno = malla({ profundidad: false })
    const grupo = new Group()
    grupo.add(ala, adorno)
    // Act
    const { tiran, ocultos } = repartoDeSombra([grupo])
    // Assert
    expect(tiran).toEqual([ala])
    expect(ocultos).toEqual([adorno])
  })

  test('la pose cambia cuando se mueve o gira lo que tira, y no con lo que no tira', () => {
    // Arrange
    const avion = crearAvion()
    avion.visible = true
    const suelo = malla({ tira: false })
    const firma = () => [...repartoDeSombra([avion, suelo]).firma]
    const antes = firma()
    // Act
    suelo.position.x = 50
    const conSueloMovido = firma()
    avion.position.x = 10
    avion.updateMatrix()
    const movido = firma()
    avion.rotation.y = 0.3
    const girado = firma()
    // Assert
    expect(mismaFirma(conSueloMovido, antes)).toBe(true)
    expect(mismaFirma(movido, antes)).toBe(false)
    expect(mismaFirma(girado, movido)).toBe(false)
  })

  test('la pose cambia cuando un grupo de árboles pasa de cerca a lejos, aunque tire lo mismo (revisión de #180)', () => {
    // Arrange: como src/arboles.js, una malla que tira sombra con dos hijas, una sola visible a la vez
    const arboles = malla()
    const cerca = malla()
    const lejos = malla()
    lejos.visible = false
    arboles.add(cerca, lejos)
    const deCerca = repartoDeSombra([arboles])
    const [tiranDeCerca, firmaDeCerca] = [[...deCerca.tiran], [...deCerca.firma]]
    // Act
    cerca.visible = false
    lejos.visible = true
    const deLejos = repartoDeSombra([arboles])
    // Assert: tiran lo mismo, pero el mapa de sombras tiene que rehacerse
    expect(deLejos.tiran).toEqual(tiranDeCerca)
    expect(mismaFirma(deLejos.firma, firmaDeCerca)).toBe(false)
  })
})

describe('crearAvion y las sombras', () => {
  test('cada pieza de la avioneta lleva material de profundidad: tira sombra en el mapa propio (src/acabado.js)', () => {
    // Arrange
    const avion = crearAvion()
    avion.visible = true
    // Act
    const { tiran, ocultos } = repartoDeSombra([avion])
    // Assert
    expect(tiran).toHaveLength(avion.children.length)
    expect(ocultos).toEqual([])
  })
})

describe('repartoDeSombra sin asignar por cuadro (#422 B2)', () => {
  test('con un reparto propio, cada cuadro llena los mismos arreglos en vez de crear otros', () => {
    // Arrange
    const casas = malla()
    const suelo = malla({ tira: false })
    const reparto = crearReparto()
    const primero = repartoDeSombra([casas, suelo], { reparto })
    const arreglos = [primero.tiran, primero.ocultos, primero.firma]
    // Act
    const segundo = repartoDeSombra([casas, suelo], { reparto })
    // Assert
    expect(segundo).toBe(reparto)
    expect([segundo.tiran, segundo.ocultos, segundo.firma]).toEqual(arreglos)
    for (const [i, a] of arreglos.entries()) expect([segundo.tiran, segundo.ocultos, segundo.firma][i]).toBe(a)
    expect(segundo.tiran).toEqual([casas])
    expect(segundo.ocultos).toEqual([suelo])
  })

  test('la firma es igual si nada se movió, y distinta si cambia qué tira (dos grupos con la misma cuenta)', () => {
    // Arrange
    const [a, b] = [malla(), malla()]
    b.visible = false
    const reparto = crearReparto()
    const antes = [...repartoDeSombra([a, b], { reparto }).firma]
    // Act
    const igual = [...repartoDeSombra([a, b], { reparto }).firma]
    a.visible = false
    b.visible = true
    const otro = [...repartoDeSombra([a, b], { reparto }).firma]
    // Assert
    expect(mismaFirma(igual, antes)).toBe(true)
    expect(mismaFirma(otro, antes)).toBe(false)
  })

  test('mismaFirma compara elemento a elemento, también el largo', () => {
    expect(mismaFirma([1, 2, 'x'], [1, 2, 'x'])).toBe(true)
    expect(mismaFirma([1, 2], [1, 2, 3])).toBe(false)
    expect(mismaFirma([1, 2, 3], [1, 2, 4])).toBe(false)
  })

  test('con alcance corto, lo marcado sombraCorta que queda más lejos no tira: se oculta en la pasada', () => {
    // Arrange: dos árboles (marcados), uno a 100 m y otro a 3 km del ojo, y una casa a 3 km (no marcada)
    const cerca = malla()
    const lejos = malla()
    const casa = malla()
    for (const m of [cerca, lejos]) m.userData.sombraCorta = true
    lejos.position.set(3000, 0, 0)
    casa.position.set(3000, 0, 0)
    for (const m of [cerca, lejos, casa]) { m.updateMatrixWorld(); m.geometry.computeBoundingSphere() }
    const ojo = new Vector3(0, 100, 0)
    // Act
    const sinTope = repartoDeSombra([cerca, lejos, casa], { ojo })
    const conTope = repartoDeSombra([cerca, lejos, casa], { ojo, alcanceCorto: 1200 })
    // Assert
    expect(sinTope.tiran).toEqual([cerca, lejos, casa])
    expect(conTope.tiran).toEqual([cerca, casa])
    expect(conTope.ocultos).toEqual([lejos])
  })
})

describe('geometriaDeSombraDe', () => {
  test('sin geometría propia de sombra, la de la malla; con ella, esa', () => {
    const m = malla()
    expect(geometriaDeSombraDe(m)).toBe(m.geometry)
    const simple = new BoxGeometry(1, 1, 1)
    m.userData.geometriaDeSombra = simple
    expect(geometriaDeSombraDe(m)).toBe(simple)
  })
})

describe('el pase de sombras con los árboles (#422 B2)', () => {
  const coords = crearCoords({ ancho: 1000, alto: 1000, metro: 0.5, plaza: [500, 500] })
  const datos = {
    n: 2, x: new Uint16Array([500, 520]), y: new Uint16Array([500, 500]), radio: new Float32Array([4, 3]),
    nace: new Uint16Array([0, 0]), muere: new Uint16Array([0, 0]), silvestre: new Uint8Array([0, 0]),
  }
  const camaraEn = (x, y, z) => {
    const c = new PerspectiveCamera(40, 1.5, 1, 50000)
    c.position.set(x, y, z)
    c.lookAt(0, 0, 0)
    c.updateMatrixWorld()
    return c
  }

  /** Un renderer de mentira que anota, de cada pasada, qué mallas se dibujan y con qué geometría y material. */
  function rendererDePrueba() {
    const pasadas = []
    let destino = null
    return {
      pasadas,
      setRenderTarget(t) { destino = t },
      clear() {},
      getPixelRatio: () => 1,
      getDrawingBufferSize: (v) => v.set(900, 600),
      render(escena) {
        const dibuja = []
        escena.traverseVisible((o) => { if (o.isMesh) dibuja.push({ o, geometria: o.geometry, material: o.material }) })
        pasadas.push({ destino, dibuja })
      },
    }
  }

  test('solo omite la sombra exterior si se aleja de la vista y conserva el paso de color', () => {
    const camera = new PerspectiveCamera(90, 1, 1, 500)
    camera.updateMatrixWorld()
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    U.uOla.value = 1e6
    U.uSol.value.set(-1, 1, 0).normalize()
    const casas = new Group()
    casas.userData.sombraLarga = true
    const scene = new Scene().add(casas)
    const izquierda = malla(), derecha = malla(), borde = malla()
    izquierda.position.set(-150, 0, -100)
    derecha.position.set(150, 0, -100)
    borde.position.set(102, 0, -100)
    casas.add(izquierda, derecha, borde)
    scene.updateMatrixWorld()
    const renderer = rendererDePrueba()
    const acabado = crearAcabado({
      renderer, scene, camera, U, limite: { x0: -5000, z0: -5000, x1: 5000, z1: 5000 },
      ajustes: { sombras: 4096, contorno: false, grano: false, alcanceSombraConstruido: 6000 },
      vista: () => ({ dist: 100, y: 0 }),
    })
    const dibujadas = i => renderer.pasadas.at(i).dibuja.map(({ o }) => o.id)
    acabado.dibujar()
    expect(dibujadas(-2)).toEqual([izquierda.id, borde.id])
    expect(dibujadas(-1)).toEqual([izquierda.id, derecha.id, borde.id])
    // La cámara se desplaza sin mover el sol. La sombra descartada vuelve a entrar.
    camera.position.x = 60
    camera.updateMatrixWorld()
    acabado.dibujar()
    expect(dibujadas(-2)).toEqual([izquierda.id, derecha.id, borde.id])
    camera.position.x = 0
    camera.updateMatrixWorld()
    U.uSol.value.x *= -1
    acabado.dibujar()
    expect(dibujadas(-2)).toEqual([derecha.id, borde.id])
    expect(dibujadas(-1)).toEqual([izquierda.id, derecha.id, borde.id])
  })

  function armar({ camara, alcanceSombraArboles = Infinity }) {
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    U.uOla.value = 1e6 // la ciudad levantada: hay sombras
    const arboles = crearArboles({ datos, coords, U })
    const scene = new Scene().add(arboles)
    const renderer = rendererDePrueba()
    const acabado = crearAcabado({
      renderer, scene, camera: camara, U, limite: { x0: -5000, z0: -5000, x1: 5000, z1: 5000 },
      ajustes: { sombras: 512, contorno: false, grano: false, alcanceSombraArboles },
      vista: () => ({ dist: camara.position.length(), y: 0 }),
    })
    arboles.actualizar({ camara, color: 1 })
    const sombra = () => renderer.pasadas.filter((p) => p.destino === acabado.mapaDeSombras)
    return { arboles, acabado, renderer, sombra }
  }

  test('de cerca, los árboles tiran sombra con la copa simple y su tronco (22 triángulos) y vuelven a su geometría al terminar', () => {
    // Arrange
    const { arboles, acabado, sombra } = armar({ camara: camaraEn(0, 150, 200) })
    const g = arboles.userData.grupos[0]
    expect(g.cerca.visible).toBe(true)
    // Act
    acabado.dibujar()
    // Assert
    const [pasada] = sombra()
    const deCerca = pasada.dibuja.find((d) => d.o === g.cerca)
    expect(deCerca.geometria).toBe(g.cerca.userData.geometriaDeSombra)
    expect(deCerca.geometria.index.count / 3).toBe(22)
    expect(deCerca.material).toBe(arboles.customDepthMaterial)
    expect(g.cerca.geometry.index.count / 3).toBe(90) // de vuelta en la escena
    expect(g.cerca.material).toBe(arboles.material)
  })

  test('si nada cambió, el mapa no se rehace; si se mueve la cámara, sí', () => {
    // Arrange
    const camara = camaraEn(0, 150, 200)
    const { acabado, sombra } = armar({ camara })
    acabado.dibujar()
    // Act
    acabado.dibujar()
    const sinCambio = sombra().length
    camara.position.set(400, 150, 200)
    camara.lookAt(0, 0, 0)
    camara.updateMatrixWorld()
    acabado.dibujar()
    // Assert
    expect(sinCambio).toBe(1)
    expect(sombra()).toHaveLength(2)
    expect(acabado.estado.cuadrosDeSombra).toBe(2)
  })

  test('lo que llega entre dos cuadros, todavía sin esfera, no rehace el mapa en el cuadro siguiente (#672)', () => {
    // Arrange: la cámara a ~4,5 km, más allá del alcance de los árboles. Un renderer que, como el de three.js,
    // calcula al dibujar la esfera de lo que no la tiene (Frustum.intersectsObject)
    const camara = camaraEn(0, 2000, 4000)
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    U.uOla.value = 1e6
    const scene = new Scene()
    const renderer = {
      ...rendererDePrueba(),
      render(escena) {
        escena.traverseVisible((o) => {
          if (!o.isMesh || !o.frustumCulled) return
          if (o.boundingSphere === null) o.computeBoundingSphere()
          else if (!o.boundingSphere && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
        })
      },
    }
    const acabado = crearAcabado({
      renderer, scene, camera: camara, U, limite: { x0: -5000, z0: -5000, x1: 5000, z1: 5000 },
      ajustes: { sombras: 512, contorno: false, grano: false, alcanceSombraArboles: 3000 },
      vista: () => ({ dist: camara.position.length(), y: 0 }),
    })
    acabado.dibujar()
    // los árboles llegan (src/main.js los agrega al terminar de bajar) sin pasar todavía por su `actualizar`
    scene.add(crearArboles({ datos, coords, U }))
    // Act
    acabado.dibujar()
    const primero = acabado.estado.cuadrosDeSombra
    acabado.dibujar()
    acabado.dibujar()
    // Assert: el primer dibujo ya los reparte como los siguientes, con la esfera que tendrán al dibujarse
    expect(acabado.estado.cuadrosDeSombra).toBe(primero)
  })

  test('invalidarSombras rehace el mapa aunque nada se haya movido', () => {
    const { acabado, sombra } = armar({ camara: camaraEn(0, 150, 200) })
    acabado.dibujar()
    acabado.invalidarSombras()
    acabado.dibujar()
    expect(sombra()).toHaveLength(2)
  })

  test('con alcance de sombra de árboles (liviano), los grupos más lejos no tiran sombra; sin él, sí', () => {
    // Arrange: la cámara a ~3 km: los árboles se ven (de lejos) pero quedan fuera del alcance liviano
    const camara = camaraEn(0, 2000, 2500)
    const completo = armar({ camara })
    const liviano = armar({ camara, alcanceSombraArboles: ALCANCE_SOMBRA_ARBOLES_LIVIANO_M })
    // Act
    completo.acabado.dibujar()
    liviano.acabado.dibujar()
    // Assert
    const arbolesEn = ({ sombra, arboles }) => sombra()[0].dibuja.filter((d) => d.o.parent === arboles).length
    expect(arbolesEn(completo)).toBeGreaterThan(0)
    expect(arbolesEn(liviano)).toBe(0)
    // y en la escena se siguen viendo
    expect(liviano.arboles.userData.grupos.some((g) => g.lejos.visible)).toBe(true)
  })

  test('el alcance liviano vale también árbol por árbol: el material de sombra descarta los que quedan más lejos (revisión de #578)', () => {
    // Arrange: una baldosa de árboles mide 2 km; la cámara cerca de un borde
    const camara = camaraEn(0, 150, 200)
    const liviano = armar({ camara, alcanceSombraArboles: ALCANCE_SOMBRA_ARBOLES_LIVIANO_M })
    const completo = armar({ camara })
    // Act
    liviano.acabado.dibujar()
    completo.acabado.dibujar()
    // Assert: el material de sombra sabe dónde está el ojo (en pasos: ojoDeSombraCorta) y hasta dónde tiran
    const u = liviano.arboles.customDepthMaterial.uniforms.uSombraCorta.value
    expect([u.x, u.y, u.z]).toEqual(ojoDeSombraCorta(camara.position))
    expect(u.w).toBe(ALCANCE_SOMBRA_ARBOLES_LIVIANO_M)
    expect(completo.arboles.customDepthMaterial.uniforms.uSombraCorta.value.w).toBeGreaterThan(1e8)
    // y el vértice de sombra saca de la vista a la instancia que queda más lejos
    const { defines, vertexShader } = liviano.arboles.customDepthMaterial
    expect(defines.SOMBRA_CORTA).toBeDefined()
    expect(vertexShader).toMatch(/#ifdef SOMBRA_CORTA[\s\S]*uSombraCorta\.w[\s\S]*gl_Position = vec4\(2\.0, 2\.0, 2\.0, 1\.0\)/)
    // en 3D, desde el árbol apoyado en el suelo: la misma medida que el descarte por grupo (revisión de #578)
    expect(vertexShader).toContain('vec3 pie = vec3(centro.x, sueloEn(centro.xz), centro.z);')
    expect(vertexShader).toContain('distance(pie, uSombraCorta.xyz) > uSombraCorta.w')
    // el material de la escena no lo hace
    expect(liviano.arboles.material.defines?.SOMBRA_CORTA).toBeUndefined()
  })

  test('en liviano, el ojo del corte árbol por árbol va en la firma del mapa: si cambia de paso, el mapa se rehace (revisión de #578)', () => {
    // Arrange
    const camara = camaraEn(37, 150, 211)
    const liviano = armar({ camara, alcanceSombraArboles: ALCANCE_SOMBRA_ARBOLES_LIVIANO_M })
    const completo = armar({ camara })
    const contiene = (firma, trozo) => firma.some((_, i) => trozo.every((v, k) => firma[i + k] === v))
    const ojo = [...ojoDeSombraCorta(camara.position), ALCANCE_SOMBRA_ARBOLES_LIVIANO_M]
    // Act
    liviano.acabado.dibujar()
    completo.acabado.dibujar()
    // Assert: en liviano la firma lleva el ojo (en pasos) y el alcance; sin límite, no hace falta
    expect(contiene(liviano.acabado.firmaDeSombras, ojo)).toBe(true)
    expect(contiene(completo.acabado.firmaDeSombras, ojo)).toBe(false)
  })
})

describe('ojoDeSombraCorta', () => {
  test('lleva el ojo al múltiplo de PASO_OJO_SOMBRA_CORTA_M más cercano: un paso corto no cambia el corte', () => {
    const p = PASO_OJO_SOMBRA_CORTA_M
    expect(ojoDeSombraCorta({ x: 0.2 * p, y: 3.7 * p, z: -1.6 * p })).toEqual([0, 4 * p, -2 * p])
    expect(ojoDeSombraCorta({ x: 0.4 * p, y: 0, z: 0 })).toEqual(ojoDeSombraCorta({ x: 0.1 * p, y: 0, z: 0 }))
    expect(PASO_OJO_SOMBRA_CORTA_M).toBeLessThanOrEqual(ALCANCE_SOMBRA_ARBOLES_LIVIANO_M / 50) // invisible a 1200 m
  })
})

describe('el descarte por grupo y el del shader miden igual (revisión de #578)', () => {
  test('con el ojo alto, el grupo se descarta por su distancia en 3D desde el ojo en pasos, como el árbol en el shader', () => {
    // Arrange: un árbol (marcado) en el origen; el ojo a 1500 m de altura justo encima
    const arbol = malla()
    arbol.userData.sombraCorta = true
    arbol.updateMatrixWorld()
    arbol.geometry.computeBoundingSphere()
    // Act
    const alto = repartoDeSombra([arbol], { ojo: new Vector3(0, 1500, 0), alcanceCorto: 1200 })
    const tiranAlto = [...alto.tiran]
    const bajo = repartoDeSombra([arbol], { ojo: new Vector3(0, 300, 0), alcanceCorto: 1200 })
    // Assert: en planta estaría a 0 m; en 3D, a 1500: no tira
    expect(tiranAlto).toEqual([])
    expect(bajo.tiran).toEqual([arbol])
  })
})

