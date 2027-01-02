// Qué árboles cercanos llevan ramas y hojas (src/graficos/bosque-cerca.js), y que en el shader cedan las masas de esos mismos.
import { afterEach, describe, test, expect, vi } from 'vitest'
import { Matrix4, PerspectiveCamera, InstancedMesh, InstancedBufferAttribute, BoxGeometry, Vector3 } from 'three'
import { ampliarBosque } from '../../src/graficos/vegetacion.js'
import * as bosqueCerca from '../../src/graficos/bosque-cerca.js'
import { crearArboles } from '../../src/arboles.js'

const pedir = async () => bosqueCerca
const SUELO = 900 // m: la altura del terreno bajo los árboles
const DE_PIE = [0, SUELO + 1.6, 0]
/** Espera a que lleguen las ramas y las hojas mirando desde ahí, y da por dibujado el cuadro que las compila. */
async function llego(b, vista, hasta = 'follaje') {
  await vi.waitFor(() => { b.mirar(vista); expect(b.de(hasta)).toBeDefined() }, { timeout: 4000 })
  b.de('follaje')?.onBeforeRender({ getRenderTarget: () => ({ samples: 4 }) })
  b.mirar(vista)
}

/** Árboles en fila hacia −z, a esas distancias del origen y en ese orden; cada uno lleva su número en la semilla. `aparte`: los de otro grupo, más lejos. */
function bosque(distancias, { liviano = false, acabado, r = 3, aparte = [], ...opciones } = {}) {
  const n = distancias.length
  const grupo = crearArboles({ datos: { n: 0, radio: [], nace: [] }, U: {} })
  const cerca = new InstancedMesh(new BoxGeometry(), grupo.material, n)
  const a = new InstancedBufferAttribute(new Float32Array(n * 4), 4)
  cerca.geometry.setAttribute('aArbol', a)
  distancias.forEach((d, i) => { cerca.setMatrixAt(i, new Matrix4().makeScale(r, r, r).setPosition(0, 0, -d)); a.setXYZW(i, 1, 0, i, 0) })
  grupo.userData.grupos = [{ cerca, caja: { x0: -r, x1: r, z0: -Math.max(...distancias), z1: -Math.min(...distancias), y0: SUELO, y1: SUELO + 3 * r } }]
  if (aparte.length) grupo.userData.grupos.push(deLejos(aparte, grupo.material, n, r))
  grupo.actualizar = () => n
  grupo.material.uniforms.uEpocaA = undefined // sin línea de tiempo
  ampliarBosque(grupo, liviano, acabado, { pedir, ...opciones })
  const mirar = ({ desde = DE_PIE, color = 1 } = {}) => {
    const camara = new PerspectiveCamera()
    camara.position.set(...desde)
    camara.updateMatrixWorld()
    grupo.actualizar({ camara, color, altoPx: 800, alturaEn: () => SUELO })
  }
  const de = (nombre) => grupo.getObjectByName(nombre)
  /** Lo que dibuja una malla: [metros hacia −z, número del árbol] de cada instancia. */
  const lleva = (nombre) => {
    const m = de(nombre)
    return Array.from({ length: m.visible ? m.count : 0 }, (_, k) => [-m.instanceMatrix.array[16 * k + 14], m.geometry.attributes.aArbol.getZ(k)])
  }
  return { grupo, cerca, mirar, de, lleva, uniforms: grupo.material.uniforms }
}

/** Un grupo que se dibuja con la malla simple, como los que quedan más allá de distanciaDeDetalle en una ventana baja. */
function deLejos(distancias, material, desde, r) {
  const malla = () => new InstancedMesh(new BoxGeometry(), material, distancias.length), [cerca, lejos] = [malla(), malla()]
  const a = new InstancedBufferAttribute(new Float32Array(distancias.length * 4), 4)
  for (const m of [cerca, lejos]) m.geometry.setAttribute('aArbol', a)
  distancias.forEach((d, i) => { cerca.setMatrixAt(i, new Matrix4().makeScale(r, r, r).setPosition(0, 0, -d)); a.setXYZW(i, 1, 0, desde + i, 0) })
  lejos.instanceMatrix = cerca.instanceMatrix
  cerca.visible = false
  return { cerca, lejos, caja: { x0: -r, x1: r, z0: -Math.max(...distancias), z1: -Math.min(...distancias), y0: SUELO, y1: SUELO + 3 * r } }
}

const { cerca: AL_LADO, media: A_DISTANCIA } = bosqueCerca.FOLLAJE

/** `cercaDe` del vértice (cuánto ceden las masas de un árbol a `d` metros): su cuerpo corre igual en JS. */
function cedeA(d, { vertexShader, uniforms }, color = 1) {
  const cuerpo = vertexShader.match(/float cercaDe\(vec3 pie\) \{([\s\S]*?)\n {2}\}/)[1]
  const smoothstep = (a, b, x) => {
    if (!(a < b)) throw new Error('smoothstep con los bordes iguales: en GLSL no está definido')
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  return new Function('pie', 'uColor', 'uOjoCerca', 'uAlcanceCerca', 'smoothstep', 'distance', cuerpo)(
    new Vector3(0, SUELO, -d), color, uniforms.uOjoCerca.value, uniforms.uAlcanceCerca.value, smoothstep, (p, q) => p.distanceTo(q))
}

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })

describe('qué árboles llevan hojas', () => {
  test('todos los de la vista hasta el alcance, los próximos con todas las suyas, y se suben de nuevo al caminar', async () => {
    const b = bosque([530, 508, 590, 640])
    await llego(b, { desde: [0, SUELO + 1.6, -500] })
    expect(b.lleva('follaje')).toEqual([[508, 1], [530, 0]])
    expect(b.lleva('follaje-medio')).toEqual([[590, 2]]) // el de 140 m, lejos
    expect(b.lleva('ramaje')).toEqual([]) // con hojas ninguno lleva además las bolas del ramaje
    const subidas = () => ['follaje', 'follaje-medio'].flatMap((n) => [b.de(n).instanceMatrix.version, b.de(n).geometry.attributes.aArbol.version])
    const antes = subidas()
    b.mirar({ desde: [0, SUELO + 1.6, -575] })
    expect(b.lleva('follaje')).toEqual([[590, 2]])
    expect(b.lleva('follaje-medio')).toEqual([[640, 3]])
    subidas().forEach((version, k) => expect(version).toBeGreaterThan(antes[k]))
  })

  test.each([
    ['a pie', [39.9, 8, 23.9, 24.2, 31, 41, 95, 97, 120, 129.9, 131], DE_PIE],
    ['desde un balcón', [22, 30, 39, 90, 128], [0, SUELO + 10, 0]],
    ['en un monte tupido', Array.from({ length: 300 }, (_, i) => 5 + ((i * 7) % 300) * 0.3), DE_PIE],
    ['con todos casi a la misma distancia', Array.from({ length: 200 }, (_, i) => 30 + i * 0.01), DE_PIE],
    ['con más de los que caben, todos a la misma distancia', Array(200).fill(30), DE_PIE],
    ['desde lo alto, con el pie más lejos que la copa', [84, 87, 87.5, 88, 89, 90, 100, 130], [0, SUELO + 40, 0]],
    ['frente a una arboleda', Array.from({ length: 300 }, (_, i) => 50 + i * 0.1), DE_PIE],
  ])('%s: las masas que ceden en el shader son las de los árboles con hojas, y solo los que ceden del todo van sin ramaje', async (_, distancias, desde) => {
    const b = bosque(distancias)
    await llego(b, { desde })
    const numeros = (nombre) => b.lleva(nombre).map(([, i]) => i).sort((p, q) => p - q)
    const ALGO = 1e-9 // el redondeo del árbol que queda justo en el borde
    const conCesion = (criterio) => distancias.flatMap((d, i) => (criterio(cedeA(d, b.grupo.material)) ? [i] : []))
    const conHojas = [...numeros('follaje'), ...numeros('follaje-medio')]
    expect(new Set(conHojas).size).toBe(conHojas.length) // ninguno se dibuja dos veces
    expect(conHojas.sort((p, q) => p - q)).toEqual(conCesion((c) => c > ALGO))
    const aTiro = conCesion((c) => c < 1).filter((i) => Math.hypot(distancias[i], desde[1] - SUELO) < 96)
    expect(numeros('ramaje')).toEqual(aTiro.sort((p, q) => distancias[p] - distancias[q]).slice(0, 144).sort((p, q) => p - q))
    expect(numeros('follaje').length).toBeLessThanOrEqual(AL_LADO.limite)
    expect(numeros('follaje-medio').length).toBeLessThanOrEqual(A_DISTANCIA.limite)
  })

  test('los números que fijan el coste: 40 copas enteras y 120 a media distancia', () => {
    expect([AL_LADO.limite, A_DISTANCIA.limite]).toEqual([40, 120])
  })

  test('en una ventana baja, el grupo que ya se dibuja con la malla simple también recibe hojas: sus masas ceden igual', async () => {
    const b = bosque([20], { aparte: [100] })
    await llego(b)
    expect(cedeA(100, b.grupo.material)).toBeGreaterThan(0.9)
    expect(b.lleva('follaje-medio')).toEqual([[100, 1]])
  })

  test('un árbol cambia de copa donde las dos miden lo mismo', async () => {
    const b = bosque([39, 60])
    await llego(b)
    const { uAlcanceJunto } = b.de('follaje').material.uniforms
    expect(b.de('follaje-medio').material).toBe(b.de('follaje').material) // un solo programa y los mismos alcances
    expect(uAlcanceJunto.value.toArray()).toEqual([AL_LADO.entero, AL_LADO.alcance])
    expect(A_DISTANCIA.entero).toBeGreaterThan(AL_LADO.alcance) // para cuando deja la copa media, ya no quedan masas
    b.mirar({ desde: [0, SUELO + 1.6, 30] }) // sin nadie al lado
    expect(b.lleva('follaje')).toEqual([])
    expect(b.lleva('follaje-medio')).toEqual([[39, 0], [60, 1]])
    expect(uAlcanceJunto.value.y).toBeGreaterThan(0) // un alcance en cero sería un smoothstep sin definir
    const tupido = bosque(Array.from({ length: 90 }, (_, i) => 5 + i * 0.3)) // al lado caben 40
    await llego(tupido)
    const { x, y } = tupido.de('follaje').material.uniforms.uAlcanceJunto.value
    const caben = Math.hypot(5 + AL_LADO.limite * 0.3, 1.6)
    expect([y, x]).toEqual([expect.closeTo(caben), expect.closeTo((caben * AL_LADO.entero) / AL_LADO.alcance)])
  })

  test('al acostar la ciudad se apagan las hojas y las masas recuperan su lugar', async () => {
    const b = bosque([3008, 3080]), desde = [0, SUELO + 1.6, -3000]
    Object.assign(b.uniforms, { uOla: { value: 1e5 }, uAnchoOla: { value: 260 } })
    await llego(b, { desde })
    expect(b.lleva('follaje')).toHaveLength(1)
    expect(b.lleva('follaje-medio')).toHaveLength(1)
    b.uniforms.uOla.value = 3200 // el frente pasa por aquí: el suelo del shader ya no es el del terreno
    b.mirar({ desde })
    expect([...b.lleva('follaje'), ...b.lleva('follaje-medio')]).toEqual([])
    expect(cedeA(3008, b.grupo.material)).toBe(0)
  })

  test('al pasar a tinta las hojas se recogen con el color y se dejan de dibujar cuando ya no miden nada', async () => {
    const b = bosque([8, 70])
    await llego(b)
    const ceden = [1, 0.8, 0.5, 0.36, 0.35, 0].map((color) => {
      b.mirar({ color })
      const cede = cedeA(8, b.grupo.material, color)
      for (const copa of ['follaje', 'follaje-medio']) expect(b.de(copa).visible).toBe(cede > 0)
      return cede
    })
    expect(ceden[0]).toBe(1)
    for (let k = 1; k < 5; k++) expect(ceden[k]).toBeLessThan(ceden[k - 1])
  })
})

describe('cuándo se piden y cómo se arman', () => {
  test.each([
    ['desde el aire', { desde: [0, SUELO + 400, 0] }],
    ['en tinta', { color: 0 }],
    ['con el grupo sin dibujar de cerca', {}, (b) => { b.cerca.visible = false }],
  ])('%s no se baja el módulo', (_, vista, preparar = () => {}) => {
    const pedidos = vi.fn(pedir), b = bosque([8], { pedir: pedidos })
    preparar(b)
    b.mirar(vista)
    expect(pedidos).not.toHaveBeenCalled()
  })

  test.each([['en liviano', { liviano: true }, ''], ['con ?sinDetalle=follaje', {}, '?sinDetalle=follaje'], ['con ?detalleZona=0', {}, '?detalleZona=0'], ['en la compilación de retirada', {}, '', 'apagado']])(
    '%s quedan las ramas y las masas no ceden el lugar', async (_, opciones, search, modo) => {
      vi.stubGlobal('location', { search })
      vi.stubEnv('VITE_DETALLE', modo)
      const b = bosque([8], opciones)
      await llego(b, {}, 'ramaje')
      expect(b.de('follaje')).toBeUndefined()
      expect(b.lleva('ramaje')).toEqual([[8, 0]])
      expect(cedeA(8, b.grupo.material)).toBe(0)
    })

  test('las mallas reciben el acabado una sola vez y comparten los uniforms del bosque', async () => {
    const b = bosque([8], { acabado: (m) => { m.fragmentShader = `// acabado\n${m.fragmentShader}` } })
    await llego(b)
    for (const { material, frustumCulled } of [b.de('ramaje'), b.de('follaje'), b.de('follaje-medio')]) {
      expect(material.fragmentShader.split('// acabado')).toHaveLength(2)
      for (const u of ['uOjoCerca', 'uAlcanceCerca', 'uColor', 'uSol']) expect(material.uniforms[u]).toBe(b.uniforms[u])
      expect(frustumCulled).toBe(false) // three.js calcula su esfera una sola vez, con los primeros árboles
    }
  })
})
