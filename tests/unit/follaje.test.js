import { describe, test, expect } from 'vitest'
import { CustomBlending, OneFactor, Vector3, ZeroFactor } from 'three'
import { BROTE, copaDeHojas, crearFollaje, DETALLE_DE_COPA, MASAS, materialDeFollaje, PARTE, prepararFollaje } from '../../src/graficos/follaje.js'
import { COLOR_CON_HOJAS } from '../../src/graficos/bosque-cerca.js'
import { BORDE_HOJAS, dibujarHojas, LADO_HOJAS } from '../../src/graficos/hojas.js'
import { crearArboles, SE_RECOGE_DESDE } from '../../src/arboles.js'
import * as glsl from '../../tools/rendimiento/glsl-min.mjs'

// La copa del árbol de la postal de la Casa Amarilla (h. 1904); la del de la calle comercial (h. 1930) mide 3,8 (docs/vegetacion.md)
const RADIO_EN_LAS_FOTOS = 3.7 // m
const metros = (radios) => radios * RADIO_EN_LAS_FOTOS
const ARBOL = { n: 1, x: [0], y: [0], radio: [1], nace: [0] }
const unArbol = () => crearArboles({ datos: ARBOL, coords: { aMundo: () => ({ x: 0, z: 0 }) }, U: {} })

const g = copaDeHojas(), media = copaDeHojas(DETALLE_DE_COPA.media)
const { position, normal, aParte, aRama, aPoda, uv } = g.attributes
const de = (parte) => [...aParte.array.keys()].filter((i) => aParte.array[i] === parte)
const en = (atributo, i) => new Vector3().fromBufferAttribute(atributo, i)
const medio = (puntos) => puntos.reduce((a, p) => a.add(p), new Vector3()).divideScalar(puntos.length)

/** Las láminas de una parte, en el orden en que se dibujan: dónde están, hacia dónde va la punta y de dónde brotan. */
function laminas(parte = PARTE.HOJAS, { index, attributes: { position, aParte, aRama, aPoda, aMedia } } = g) {
  const lista = []
  for (let k = 0; k < index.count; k += 6) {
    const i = index.getX(k)
    if (aParte.getX(i) !== parte) continue
    const [a, b, c, d] = [0, 1, 2, 3].map((q) => en(position, i + q))
    lista.push({ centro: medio([a, b, c, d]), u: b.clone().sub(a).multiplyScalar(0.5), v: d.clone().sub(a).multiplyScalar(0.5), nace: en(aRama, i), poda: aPoda.getX(i), enMedia: aMedia.getX(i) })
  }
  return lista
}

const porMechon = (gajos) => [...Map.groupBy(gajos, ({ nace }) => nace.toArray().join()).values()]
/** En cuántas partes queda la copa, si se tocan los mechones que tienen gajos a menos de `enlace` radios. */
function partes(mechones, enlace) {
  const seTocan = (a, b) => a.some((p) => b.some((q) => p.centro.distanceTo(q.centro) < enlace))
  let cuantas = 0
  for (const faltan = new Set(mechones); faltan.size; cuantas++) {
    const pila = [...faltan].slice(0, 1)
    faltan.delete(pila[0])
    while (pila.length) {
      const uno = pila.pop()
      for (const otro of [...faltan]) if (seTocan(uno, otro)) { faltan.delete(otro); pila.push(otro) }
    }
  }
  return cuantas
}

/** El diámetro medio de la madera que corta el plano `y`, en radios del árbol. */
function grueso({ index, attributes: { position: p, aParte: tipo } }, y) {
  const corte = []
  for (let k = 0; k < index.count; k++) {
    const [i, j] = [index.getX(k), index.getX(k % 3 === 2 ? k - 2 : k + 1)], [a, b] = [en(p, i), en(p, j)]
    if (tipo.getX(i) === PARTE.MADERA && (a.y - y) * (b.y - y) < 0) corte.push(a.lerp(b, (y - a.y) / (b.y - a.y)))
  }
  const centro = medio(corte)
  return (2 * corte.reduce((s, q) => s + q.distanceTo(centro), 0)) / corte.length
}

const RUMBOS = [0, 1.1, 2.3]
const dibujo = dibujarHojas()
const LADO = 160, M = 2.4 / LADO
/** Qué celdas de una cuadrícula de 2,4 radios tapan las hojas, miradas de lado desde `rumbo`. */
function silueta(hojas, variedad, rumbo) {
  const { ancho, datos } = dibujo
  const tapado = new Uint8Array(LADO * LADO), [c, s] = [Math.cos(rumbo), Math.sin(rumbo)]
  const plano = (p) => [p.x * c + p.z * s, p.y]
  for (const { centro, u, v } of hojas) {
    const [[x, y], [ux, uy], [vx, vy]] = [centro, u, v].map(plano), det = ux * vy - uy * vx
    if (Math.abs(det) < 1e-7) continue
    const [dx, dy] = [Math.abs(ux) + Math.abs(vx), Math.abs(uy) + Math.abs(vy)], celda = (t, desde) => Math.round((t - desde) / M)
    for (let j = celda(y - dy, 0.6); j <= celda(y + dy, 0.6); j++) for (let i = celda(x - dx, -1.2); i <= celda(x + dx, -1.2); i++) {
      const [px, py] = [-1.2 + i * M - x, 0.6 + j * M - y], a = (px * vy - py * vx) / det, b = (ux * py - uy * px) / det
      if (Math.abs(a) > 1 || Math.abs(b) > 1 || i < 0 || j < 0 || i >= LADO || j >= LADO) continue
      const [q, r] = [a, b].map((t) => Math.min(LADO_HOJAS - 1, Math.floor(((t * BORDE_HOJAS + 1) / 2) * LADO_HOJAS)))
      if (datos[(r * ancho + variedad * LADO_HOJAS + q) * 4 + 3] >= 128) tapado[j * LADO + i] = 1
    }
  }
  return tapado
}
/** Qué parte del interior de la copa deja ver el cielo. */
function cieloEntre(hojas, variedad, rumbo) {
  const tapado = silueta(hojas, variedad, rumbo)
  // adentro: a menos de la mitad del ancho de la copa a cada lado, lejos de la orilla
  let [dentro, cielo] = [0, 0]
  for (let j = 0; j < LADO; j++) {
    const fila = tapado.subarray(j * LADO, (j + 1) * LADO), [x0, x1] = [fila.indexOf(1), fila.lastIndexOf(1)]
    if ((x1 - x0) * M < 1) continue
    const orilla = Math.round(0.14 / M)
    for (let i = x0 + orilla; i <= x1 - orilla; i++) { dentro++; cielo += 1 - fila[i] }
  }
  return cielo / dentro
}

describe('el árbol visto de cerca', () => {
  test('cabe en el radio del árbol y en la altura que ya ocupa su copa', () => {
    for (let i = 0; i < position.count; i++) {
      expect(Math.hypot(position.getX(i), position.getZ(i))).toBeLessThanOrEqual(1)
      expect(position.getY(i)).toBeLessThanOrEqual(2.75)
      expect(position.getY(i)).toBeGreaterThanOrEqual(-0.35)
    }
  })

  test('no pasa de mil triángulos por ejemplar y siempre es el mismo', () => {
    expect(g.index.count / 3).toBe(986)
    expect(laminas()).toHaveLength(248)
    expect(copaDeHojas().attributes.position.array).toEqual(position.array)
  })

  test('las normales son unitarias y cada lámina sabe de dónde brota', () => {
    for (let i = 0; i < normal.count; i++) expect(en(normal, i).length()).toBeCloseTo(1)
    for (const { centro, v, nace } of [...laminas(), ...laminas(PARTE.MATAS)]) {
      const hasta = centro.clone().sub(nace)
      expect(hasta.length()).toBeLessThan(0.3)
      expect(hasta.normalize().dot(v.clone().normalize())).toBeGreaterThan(0.99) // crece hacia su punta
    }
  })

  test('ningún mechón cuelga solo fuera de la copa', () => {
    const nudos = porMechon(laminas()).map((gajos) => ({ nace: gajos[0].nace, largo: Math.max(...gajos.map(({ v }) => v.length())) }))
    const deAfuera = nudos.filter(({ nace }) => Math.hypot(nace.x, nace.z) > 0.6)
    expect(deAfuera.length).toBeGreaterThan(8)
    for (const nudo of deAfuera) {
      expect(Math.min(...nudos.filter((otro) => otro !== nudo).map((otro) => otro.nace.distanceTo(nudo.nace)))).toBeLessThan(0.3)
      expect(nudo.largo).toBeGreaterThan(0.13) // achicado para caber en el radio, parece una hoja suelta
    }
    expect(partes(porMechon(laminas()), 0.25)).toBe(1) // la copa es una sola pieza
  })

  test('un árbol ralo pierde mechones sin partirse: lo que le queda es siempre una sola copa', () => {
    const todos = porMechon(laminas())
    for (const ralo of [0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3]) {
      const quedan = todos.filter(([{ poda }]) => poda >= ralo)
      expect(1 - quedan.length / todos.length, `poda ${ralo}`).toBeCloseTo(ralo, 1)
      expect(partes(quedan, 0.27), `poda ${ralo}`).toBe(1)
    }
    for (const [{ nace, poda }] of todos) if (nace.y > 2.3) expect(poda).toBe(1) // ahí se paran las guacamayas
    for (const i of [...de(PARTE.MADERA), ...de(PARTE.MATAS)]) expect(aPoda.getX(i)).toBe(1)
  })

  test('el tronco es del grueso de los de las fotos, se ensancha un poco al pie y entra en la tierra', () => {
    const aLaAlturaDelPecho = metros(grueso(g, 1.3 / RADIO_EN_LAS_FOTOS)), alPie = metros(grueso(g, 0.01))
    expect(aLaAlturaDelPecho).toBeGreaterThan(0.36) // 1904: 0,36–0,40 m
    expect(aLaAlturaDelPecho).toBeLessThan(0.54) // h. 1930: 0,50 m
    expect(alPie / aLaAlturaDelPecho).toBeGreaterThan(1.1)
    expect(alPie / aLaAlturaDelPecho).toBeLessThan(1.5)
    expect(Math.min(...de(PARTE.MADERA).map((i) => position.getY(i)))).toBeLessThan(-0.3) // en una cuesta no queda al aire
  })

  test('el tronco del árbol de lejos tiene el mismo grueso: no adelgaza al acercarse', () => {
    const { geometry } = unArbol().userData.grupos[0].cerca
    for (const y of [0.1, 0.35, 0.6]) expect(Math.abs(metros(grueso(geometry, y) - grueso(g, y)))).toBeLessThan(0.1)
  })

  test('sus masas son las de la copa de lejos: las hojas brotan donde estaba cada una y se dan la misma sombra', () => {
    const { position: p, aParte: tipo } = unArbol().userData.grupos[0].cerca.geometry.attributes
    const deLejos = [...tipo.array.keys()].filter((i) => tipo.getX(i) === 0).map((i) => en(p, i)), porMasa = deLejos.length / MASAS.length
    MASAS.forEach(({ r, alto, centro }, m) => {
      const puntos = deLejos.slice(m * porMasa, (m + 1) * porMasa), eje = medio(puntos)
      expect(eje.distanceTo(centro)).toBeLessThan(1e-5)
      expect(Math.max(...puntos.map((q) => q.y)) - eje.y).toBeCloseTo(alto, 5)
      expect(Math.max(...puntos.map((q) => Math.hypot(q.x - eje.x, q.z - eje.z)))).toBeCloseTo((r * 2) / Math.sqrt(5), 5) // un icosaedro
    })
  })

  test('las ramas nacen dentro del tronco y toda rama termina en hojas: ningún mechón flota', () => {
    const anillos = new Map() // los vértices de cada anillo comparten su eje
    for (const i of de(PARTE.MADERA)) {
      const eje = en(aRama, i), clave = eje.toArray().map((t) => t.toFixed(4)).join()
      const anillo = anillos.get(clave) ?? { eje, radio: 0 }
      anillos.set(clave, { eje, radio: Math.max(anillo.radio, en(position, i).distanceTo(eje)) })
    }
    const puntas = [...anillos.values()].filter(({ eje, radio }) => radio === 0 && eje.y > 1.1).map(({ eje }) => eje)
    const nudos = laminas().map(({ nace }) => nace), cerca = (p, lista) => Math.min(...lista.map((q) => q.distanceTo(p)))
    expect(puntas.length).toBeGreaterThan(50)
    for (const punta of puntas) expect(cerca(punta, nudos)).toBeLessThan(1e-4)
    for (const nudo of nudos) expect(cerca(nudo, puntas)).toBeLessThan(1e-4)
    const maestras = [...anillos.values()].filter(({ eje, radio }) => Math.hypot(eje.x, eje.z) < 0.03 && eje.y > 0.5 && eje.y < 0.85 && radio < 0.05)
    expect(maestras).toHaveLength(4)
  })

  test('los gajos salen hacia afuera y cuelgan, como las ramillas de las fotos', () => {
    const todos = laminas().slice(0, -1)
    expect(todos.filter(({ v }) => v.y < 0).length / todos.length).toBeGreaterThan(0.6)
    const haciaFuera = ({ centro, v }) => centro.x * v.x + centro.z * v.z > 0
    expect(todos.filter(haciaFuera).length / todos.length).toBeGreaterThan(0.7)
  })

  test('entre las hojas se ve el cielo, tanto como en las fotos: entre el 9 y el 41 % del interior de la copa', () => {
    for (const variedad of [0, 1]) for (const rumbo of RUMBOS) {
      expect(cieloEntre(laminas(), variedad, rumbo), `variedad ${variedad}, rumbo ${rumbo}`).toBeGreaterThan(0.09)
      expect(cieloEntre(laminas(), variedad, rumbo), `variedad ${variedad}, rumbo ${rumbo}`).toBeLessThan(0.41)
    }
  })

  test('quedan gajos junto a la percha de las guacamayas y en los cuatro costados', () => {
    const todos = laminas().map(({ centro }) => centro)
    expect(todos.some((p) => Math.hypot(p.x, p.z) < 0.3 && p.y > 2.35)).toBe(true)
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) expect(todos.filter((p) => p.x * sx > 0.2 && p.z * sz > 0.2).length).toBeGreaterThan(15)
  })

  test('las matas del pie son bajas: medio metro en un árbol de la calle', () => {
    const alto = metros(Math.max(...de(PARTE.MATAS).map((i) => position.getY(i))))
    expect(alto).toBeGreaterThan(0.3)
    expect(alto).toBeLessThan(0.7)
  })
})

describe('la copa a media distancia', () => {
  const suyas = laminas(PARTE.HOJAS, media)

  test('cuesta menos de la mitad que la de cerca y ocupa el mismo lugar', () => {
    expect(media.index.count / 3).toBe(478)
    expect(suyas).toHaveLength(124)
    expect(laminas(PARTE.MATAS, media)).toEqual([])
    const p = media.attributes.position
    for (let i = 0; i < p.count; i++) {
      expect(Math.hypot(p.getX(i), p.getZ(i))).toBeLessThanOrEqual(1)
      expect(p.getY(i)).toBeLessThanOrEqual(2.75)
    }
  })

  test('el tronco y las ramas maestras son los mismos en las dos: al cambiar de copa no saltan', () => {
    const madera = ({ attributes: { position: p, aParte: tipo, aMedia } }) =>
      [...tipo.array.keys()].filter((i) => tipo.getX(i) === PARTE.MADERA && aMedia.getX(i) > 0).map((i) => en(p, i).toArray())
    expect(madera(media).length).toBeGreaterThan(100)
    expect(madera(media)).toEqual(madera(g))
  })

  test('donde termina la de cerca, sus gajos ya son los de la media: cambiar una por otra no se ve', () => {
    const quedan = laminas().filter(({ enMedia }) => enMedia > 0)
    expect(quedan).toHaveLength(suyas.length)
    for (const { centro, u, v, nace, enMedia } of quedan) {
      const crecido = nace.clone().addScaledVector(centro.clone().sub(nace), enMedia)
      const igual = suyas.find((otra) => otra.nace.distanceTo(nace) < 1e-6 && otra.centro.distanceTo(crecido) < 1e-4)
      expect(igual, nace.toArray().join()).toBeDefined()
      expect(igual.u.distanceTo(u.clone().multiplyScalar(enMedia))).toBeLessThan(1e-4)
      expect(igual.v.distanceTo(v.clone().multiplyScalar(enMedia))).toBeLessThan(1e-4)
    }
  })

  test('deja ver el cielo igual que la de cerca', () => {
    for (const variedad of [0, 1]) {
      const promedio = (hojas) => RUMBOS.reduce((t, rumbo) => t + cieloEntre(hojas, variedad, rumbo), 0) / RUMBOS.length
      expect(Math.abs(promedio(suyas) - promedio(laminas()))).toBeLessThan(0.06)
    }
  })

  test('cubre lo mismo que la de cerca: un árbol no se ve más lleno ni más ralo al acercarse', () => {
    const cubre = (hojas) => [0, 1].flatMap((variedad) => RUMBOS.map((rumbo) => silueta(hojas, variedad, rumbo).reduce((a, b) => a + b))).reduce((a, b) => a + b)
    expect(Math.abs(cubre(suyas) / cubre(laminas()) - 1)).toBeLessThan(0.02)
  })

  test('la media no cambia con la distancia: es la malla que queda', () => {
    expect([...new Set(media.attributes.aMedia.array)]).toEqual([1])
  })

  test('un árbol ralo pierde los mismos mechones en las dos, y de lejos también le queda una sola copa', () => {
    const deCadaNudo = (copa) => porMechon(laminas(PARTE.HOJAS, copa)).map(([{ nace, poda }]) => [nace.toArray().join(), poda]).sort()
    expect(deCadaNudo(media)).toEqual(deCadaNudo(g))
    // los centros quedan más lejos entre sí que en la de cerca, pero las hojas son más grandes. Cada grado de poda cuenta: con
    // los enlaces de la otra copa, a uno de cada cuatro árboles le quedaba un ramillete suelto
    for (const ralo of [...new Set(suyas.map(({ poda }) => poda))]) {
      const quedan = porMechon(laminas(PARTE.HOJAS, media)).filter(([{ poda }]) => poda >= ralo)
      expect(partes(quedan, 0.31), `poda ${ralo}`).toBe(1)
    }
  })
})

describe('el material de las hojas', () => {
  const { material } = unArbol()

  test('sale del shader de los árboles tal como se escribe y tal como queda al construir, sin espacios', () => {
    const chico = { uniforms: material.uniforms, vertexShader: glsl.minificarGlsl(material.vertexShader), fragmentShader: glsl.minificarGlsl(material.fragmentShader) }
    expect(chico.vertexShader).not.toBe(material.vertexShader)
    for (const m of [material, chico]) {
      const hojas = materialDeFollaje(m, null)
      expect(hojas.vertexShader).toContain('brota')
      expect(hojas.fragmentShader).toContain('discard')
      expect(hojas.uniforms.uSol).toBe(material.uniforms.uSol)
    }
  })

  test('las derivadas se toman antes de descartar: después ya no valen en los píxeles vecinos y el borde de la hoja sale negro', () => {
    const despues = materialDeFollaje(material, null).fragmentShader.split('discard').slice(1).join('')
    expect(despues).not.toBe('')
    expect(despues).not.toMatch(/dFdx|dFdy|fwidth/)
  })

  test('las láminas van recortadas a donde hay hojas y de afuera hacia adentro: las de adelante tapan a las demás', () => {
    const lejania = laminas().map(({ centro }) => centro.distanceTo(new Vector3(0, 1.75, 0)))
    expect(lejania.length).toBeGreaterThan(200)
    for (let k = 1; k < lejania.length; k++) expect(lejania[k]).toBeLessThanOrEqual(lejania[k - 1] + 1e-6)
    for (const i of de(PARTE.HOJAS)) for (const t of [uv.getX(i), uv.getY(i)]) expect(Math.abs(2 * t - 1)).toBeCloseTo(BORDE_HOJAS, 5)
  })

  test('el sol y el cielo de las hojas se calculan en cada vértice y no en cada píxel: la copa tiene muchas capas', () => {
    const { vertexShader, fragmentShader } = materialDeFollaje(material, null)
    expect(vertexShader).toContain('float solEn(vec3 mundo, vec3 N)')
    expect(vertexShader).not.toContain('gl_FragCoord')
    expect(fragmentShader.match(/solEn\(/g)).toHaveLength(2) // su definición y la madera
    expect(fragmentShader).toMatch(/if \(esHoja\) \{[^}]*sol = vLuz\.x;/)
  })

  test('al acercarse, primero brotan las hojas y después se recogen las masas: la copa no se desinfla', () => {
    const brota = (cerca, demora) => Math.min(1, Math.max(0, cerca * BROTE.ritmo - BROTE.azar * demora))
    const promedio = (cerca) => Array.from({ length: 101 }, (_, i) => brota(cerca, i / 100)).reduce((a, b) => a + b) / 101
    expect(promedio(SE_RECOGE_DESDE)).toBeGreaterThan(0.75)
    expect(brota(0.7, 1)).toBe(1) // ninguna llega tarde
    expect(promedio(0.02)).toBeLessThan(0.01) // y nada aparece de golpe en el borde del alcance
    expect(materialDeFollaje(material, null).vertexShader).toContain(`float tarda = aParte > 3.5 ? ${BROTE.azar} * azar(`)
  })

  test('el filo de la hoja se corta a la mitad cuando no hay muestras que repartir, para que no engorde', () => {
    const hojas = crearFollaje(material, { cerca: 2, media: 2 }, { cerca: g, media: g, lamina: null })
    const dibujar = (renderer) => { hojas.cerca.onBeforeRender(renderer); return hojas.material.uniforms.uCorte.value }
    const pantalla = (antialias) => ({ getRenderTarget: () => null, getContextAttributes: () => ({ antialias }) })
    expect(dibujar({ getRenderTarget: () => ({ samples: 4 }) })).toBeLessThan(0.1)
    expect(dibujar({ getRenderTarget: () => ({ samples: 0 }) })).toBe(0.5)
    expect(dibujar(pantalla(true))).toBeLessThan(0.1)
    expect(dibujar(pantalla(false))).toBe(0.5)
    expect(hojas.material.fragmentShader).toContain('if (cubre < uCorte) discard;')
  })

  test('cada malla lleva su copa: la entera, los de al lado; la liviana, los demás', async () => {
    const dadas = await prepararFollaje(), hojas = crearFollaje(material, { cerca: 2, media: 3 }, dadas)
    expect([hojas.cerca.name, hojas.media.name]).toEqual(['follaje', 'follaje-medio'])
    expect(hojas.cerca.geometry.index.count).toBe(g.index.count)
    expect(hojas.media.geometry.index.count).toBe(media.index.count)
    expect([hojas.cerca, hojas.media].map((m) => m.geometry.attributes.aArbol.count)).toEqual([2, 3])
  })

  test('las hojas no escriben el alfa del cuadro: el contorno de la tinta lee ahí el número de tejado', () => {
    const { blending, blendSrcAlpha, blendDstAlpha } = materialDeFollaje(material, null)
    expect([blending, blendSrcAlpha, blendDstAlpha]).toEqual([CustomBlending, ZeroFactor, OneFactor])
  })

  test('de lejos la lámina se lee hasta un nivel más gruesa: una hoja de un píxel titila al caminar', () => {
    const [, nivel] = materialDeFollaje(material, null).fragmentShader.match(/texture2D\(tHojas, vHoja, ([^;]*)\);/)
    const aMetros = (d) => new Function('smoothstep', 'distance', 'cameraPosition', 'vMundo', 'uVista', `return ${nivel}`)(
      (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, () => d, 0, 0, { y: (2 * Math.tan(Math.PI / 6)) / 1080 })
    expect(aMetros(10)).toBe(0)
    expect(aMetros(40)).toBeGreaterThan(0.2)
    expect(aMetros(70)).toBeCloseTo(1, 1)
    expect(aMetros(130)).toBe(1) // con más, los árboles chicos pierden superficie
  })

  test('al mirar hacia el sol, las masas de lejos se aclaran como las hojas: entre una copa y la otra no queda un anillo oscuro', () => {
    const [, luz] = material.fragmentShader.match(/verde \+= (pow\(max\(0\., dot\(-V, uSol\)\), 1\.5\) \* [^;]*) \* vec3\(\.2, \.27, \.03\);/)
    const pasa = (haciaElSol, vuelta) => new Function('pow', 'max', 'dot', 'V', 'uSol', 'vuelta', `return ${luz}`)(Math.pow, Math.max, (a, b) => a * b, -haciaElSol, 1, vuelta)
    expect(pasa(-1, 0.5)).toBe(0) // de espaldas al sol no cambia nada
    expect(pasa(1, 1)).toBeGreaterThan(4 * pasa(1, 0)) // por la orilla, donde la copa es fina: así la masa conserva su volumen
    expect(pasa(1, 1 / 3)).toBeCloseTo(0.3) // en promedio sobre una bola, lo que dan las hojas a 90 m
    expect(materialDeFollaje(material, null).fragmentShader.match(/dot\(-V, uSol\)/g)).toHaveLength(1) // las hojas traen el suyo
  })

  test('las hojas se apagan con el mismo color con que el shader termina de recogerlas', () => {
    expect(material.vertexShader).toContain(`smoothstep(${String(COLOR_CON_HOJAS).replace(/^0/, '')}, 1., uColor)`)
  })

  test('avisa si el shader de los árboles cambió y ya no sabe dónde poner las hojas', () => {
    expect(() => materialDeFollaje({ ...material, uniforms: {}, vertexShader: 'void main() {}', fragmentShader: '' }, null)).toThrow(/follaje/)
  })
})
