// El vértice de los árboles que se tienen al lado (src/arboles.js, src/graficos/follaje.js): sus líneas corren aquí en JS.
import { describe, test, expect } from 'vitest'
import { crearArboles } from '../../src/arboles.js'
import { crearBosqueCerca, FOLLAJE } from '../../src/graficos/bosque-cerca.js'
import { atlasDeVisita } from '../../src/graficos/atlas-visita.js'
import { copaDeHojas, materialDeFollaje } from '../../src/graficos/follaje.js'

const [MASA, MADERA, HOJAS] = [0, 1, 4] // aParte

/** El vértice que le queda a un material con sus #define. */
function efectivo({ vertexShader, defines = {} }) {
  const pila = [], lineas = []
  for (const linea of vertexShader.split('\n')) {
    const [, orden, resto = ''] = linea.match(/^\s*#(\w+)\s*(.*)$/) ?? []
    if (orden === 'endif') pila.pop()
    else if (orden === 'else') pila.push(!pila.pop())
    else if (orden === 'ifdef') pila.push(resto.trim() in defines)
    else if (pila.every(Boolean)) lineas.push(linea)
  }
  return lineas.join('\n')
}

const grupo = crearArboles({ datos: { n: 1, x: [0], y: [0], radio: [1], nace: [0] }, coords: { aMundo: () => ({ x: 0, z: 0 }) }, U: {} })
const original = { uniforms: grupo.material.uniforms, vertexShader: grupo.material.vertexShader, fragmentShader: grupo.material.fragmentShader }
crearBosqueCerca({ grupo, original, liviano: false })
const deLejos = efectivo(grupo.material), ramas = efectivo(grupo.getObjectByName('ramaje').material)
const hojas = efectivo(materialDeFollaje(original, null)), sombra = efectivo(grupo.customDepthMaterial)

/** A qué distancia del centro de la copa queda un punto que estaba a `p` radios, con el árbol a mano (vCerca = 1) o donde se diga. */
function queda(codigo, p, aParte, vCerca = 1, aRama = 0) {
  const linea = codigo.match(/^\s*((?:if \(aParte < \.5\) )?p (?:=|-=) [^\n]*vCerca[^\n]*)$/m)?.[1]
  if (!linea) return p
  return new Function('p', 'n', 'aRama', 'vCerca', 'aParte', 'mix', 'vec3', `${linea}\nreturn p`)(p, 1, aRama, vCerca, aParte, (a, b, t) => a + (b - a) * t, (x) => x)
}

describe('el vértice del árbol que se tiene al lado', () => {
  test('las masas se recogen hasta un punto y el ramaje hasta su eje: no queda ninguna bola dentro de la copa', () => {
    expect(queda(deLejos, 0.72, MASA)).toBe(0)
    expect(queda(ramas, 0.33, MASA)).toBe(0)
    expect(queda(ramas, 0.036, MADERA)).toBe(0)
    expect(queda(deLejos, 0.72, MASA, 0)).toBe(0.72)
    expect(queda(ramas, 0.33, MASA, 0)).toBe(0.33)
  })

  test('los penachos se van con las masas al medio de la copa: recogidos cada uno en su lugar colgaban como frutas', () => {
    const [enSuLugar, PENACHO] = [0.6, 2]
    for (const vCerca of [0, 0.3, 0.6, 0.9, 1]) for (const parte of [MASA, PENACHO]) expect(queda(ramas, 0.9, parte, vCerca, enSuLugar)).toBeCloseTo(queda(deLejos, 0.9, MASA, vCerca))
    expect(queda(ramas, 0.64, MADERA, 1, enSuLugar)).toBeCloseTo(enSuLugar)
  })

  test('el tronco de lejos queda dentro del de cerca, sin darse vuelta', () => {
    const anchoEn = ({ attributes: { position: p, aParte } }, y) => Math.min(...[...aParte.array.keys()].filter((i) => aParte.getX(i) === MADERA && Math.abs(p.getY(i) - y) < 0.06 && Math.hypot(p.getX(i), p.getZ(i)) < 0.2).map((i) => Math.hypot(p.getX(i), p.getZ(i))))
    const base = grupo.userData.grupos[0].cerca.geometry
    const [abajo, arriba] = [-0.3, 1.35].map((y) => anchoEn(base, y))
    expect(queda(deLejos, arriba, MADERA)).toBeGreaterThanOrEqual(0)
    const alPie = queda(deLejos, abajo + (arriba - abajo) * (0.3 / 1.65), MADERA)
    expect(alPie).toBeLessThan(anchoEn(copaDeHojas(), 0))
  })

  test('ni el árbol con hojas ni la sombra ceden nada', () => {
    expect(queda(hojas, 0.5, MASA)).toBe(0.5)
    expect(sombra).toContain('float cerca = 0.;')
    expect(sombra).not.toContain('cerca = cercaDe')
  })

  /** Dónde queda la punta de una pieza de 0,2 que nace en 1. `cerca`: cuánto cedieron las masas; `junto`: 1 al lado, 0 donde empieza la copa media. */
  function punta({ cerca, junto, suerte, aParte, aMedia = 1 }) {
    const [, tarda] = hojas.match(/float tarda = ([^;]*);/), [, brota] = hojas.match(/float brota = ([^;]*);/), [, abrir] = hojas.match(/(p = aRama \+ [^;]*;)/)
    const clamp = (x, a, c) => Math.min(c, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
    const demora = new Function('aParte', 'azar', 'aRama', 's', `return ${tarda}`)(aParte, () => suerte, {}, 0)
    const b = new Function('cerca', 'junto', 'aMedia', 'tarda', 'clamp', 'mix', `return ${brota}`)(cerca, junto, aMedia, demora, clamp, mix)
    return new Function('p', 'aRama', 'brota', `${abrir} return p`)(1.2, 1, b)
  }

  test('cada pieza está recogida donde las masas siguen enteras y abierta del todo donde ya cedieron', () => {
    for (const aParte of [MADERA, HOJAS]) for (const suerte of [0, 0.5, 0.999]) for (const junto of [0, 1]) {
      expect(punta({ cerca: 0, junto, suerte, aParte })).toBe(1) // en el nacimiento de su gajo
      expect(punta({ cerca: 1, junto, suerte, aParte })).toBeCloseTo(1.2)
    }
  })

  test('al alejarse, los gajos de más se recogen y los otros crecen hasta el tamaño de la copa media', () => {
    for (const aParte of [MADERA, HOJAS]) for (const suerte of [0, 0.5, 0.999]) for (const aMedia of [0, 1, 1.4]) {
      expect(punta({ cerca: 1, junto: 1, suerte, aParte, aMedia })).toBeCloseTo(1.2)
      expect(punta({ cerca: 1, junto: 0, suerte, aParte, aMedia })).toBeCloseTo(1 + 0.2 * aMedia)
    }
  })

  test('la copa entera se mide desde el ojo al pie del árbol: completa al lado, media donde termina su alcance', () => {
    const [, regla] = hojas.match(/float junto = ([^;]*);/), { entero, alcance } = FOLLAJE.cerca, SUELO = 900
    const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    const aMetros = (d) => new Function('smoothstep', 'distance', 'uAlcanceJunto', 'uOjoCerca', 'pie', 'centro', `return ${regla}`)(
      smoothstep, (p, q) => Math.hypot(...p.map((t, k) => t - q[k])), { x: entero, y: alcance }, [0, SUELO, 0], [d, SUELO, 0], [d, 0, 0])
    expect([5, entero].map(aMetros)).toEqual([1, 1])
    expect([alcance, 90].map(aMetros)).toEqual([0, 0])
    expect(aMetros(28)).toBeGreaterThan(aMetros(36))
    expect(aMetros(36)).toBeGreaterThan(0)
  })

  test('el sorteo que quita piezas es solo de las matas: ningún árbol pierde las hojas', () => {
    const [, regla] = hojas.match(/if \(([^()]*)\) \{\s*if \(azar\(s \* 1\.8\)/)
    const seSortea = new Function('aParte', `return ${regla}`)
    expect([0, 1, 2, 3, 4].filter((parte) => seSortea(parte))).toEqual([3])
  })

  test('hay árboles más ralos que otros, hasta un 30 % menos, y cuáles mechones pierden no depende de la tarjeta de video', () => {
    const [, ralo] = hojas.match(/if \(aPoda < ([^;]*)\) brota = 0\.;/)
    const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    const de = (suerte) => new Function('azar', 's', 'smoothstep', `return ${ralo}`)(() => suerte, 0, smoothstep)
    expect([0, 0.35, 1].map(de)).toEqual([0, 0, 0.3])
    expect(de(0.7)).toBeGreaterThan(0.1)
    expect(hojas).not.toMatch(/azar\(dot\(aRama[^;]*\)\) </) // un sorteo por posición daba otra poda en cada una
  })

  test('los árboles grandes llevan siempre la hoja chica: una hoja no crece con su árbol', () => {
    const [, variedad] = hojas.match(/float variedad = ([^;]*);/)
    const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    const de = (radio, suerte) => new Function('azar', 's', 'radio', 'smoothstep', 'min', 'floor', `return ${variedad}`)(() => suerte, 0, radio, smoothstep, Math.min, Math.floor)
    for (const suerte of [0, 0.3, 0.7, 0.999]) expect(de(3.7, suerte)).toBe(1)
    expect([0, 0.3, 0.7, 0.999].map((suerte) => de(1.9, suerte))).toEqual([0, 0, 1, 1])
  })

  test('el tronco se curva sin mover el pie ni la percha de las guacamayas', () => {
    const [, curva] = deLejos.match(/p\.xz \+= ([^;]*);/)
    const lado = (y) => new Function('p', 's', 'sin', 'cos', 'clamp', 'vec2', `return ${curva}`)({ y }, 1, Math.sin, Math.cos, (x, a, c) => Math.min(c, Math.max(a, x)), (x) => x)
    expect(lado(0)).toBeCloseTo(0)
    expect(lado(-0.3)).toBeCloseTo(0)
    expect(lado(2.6)).toBeCloseTo(0, 4)
    expect(Math.abs(lado(1.3))).toBeGreaterThan(0.01)
  })

  // Una pieza que se recoge llega a ser más fina que una muestra de la pantalla. Ahí lo interpolado puede no ser un número:
  // dos puntos negros en la pared que estaba detrás de un árbol de 1911, a media transición
  test('un color que no es un número no deja un punto negro, en ninguno de los tres materiales', () => {
    const { bosque } = atlasDeVisita(false, () => {})
    for (const material of [grupo.material, grupo.getObjectByName('ramaje').material, materialDeFollaje(original, null)]) {
      const conAtlas = { uniforms: {}, fragmentShader: material.fragmentShader }
      bosque(conAtlas)
      for (const { fragmentShader } of [material, conAtlas]) {
        const final = fragmentShader.slice(fragmentShader.lastIndexOf('gl_FragColor = vec4('))
        const [, condicion, color] = final.match(/\n\s*if \((.*)\) gl_FragColor\.rgb = (\w+);/)
        const roto = (g) => new Function('gl_FragColor', 'floatBitsToUint', `return ${condicion.replaceAll(/(0x\w+)u/g, '$1')}`)({ g }, (x) => new Uint32Array(Float32Array.of(x).buffer)[0])
        expect([NaN, Infinity, -Infinity].map(roto)).toEqual([true, true, true])
        expect([0, 0.5, 3.4, 1e5, -1].map(roto)).toEqual([false, false, false, false, false])
        // lo que pone en su lugar sale de valores planos, que no se interpolan
        expect(color).toBe('medio')
        expect(fragmentShader).toMatch(/flat varying float vParte, vSemilla, vSilvestre;/)
        expect(fragmentShader.match(/vec3 medio = ([^;]*);/)[1].match(/\bv[A-Z]\w*/g)).toBeNull()
        expect(fragmentShader.match(/float seco = ([^;]*);/)[1].match(/\bv[A-Z]\w*/g)).toEqual(['vSemilla', 'vSilvestre'])
      }
    }
  })

  test('la sombra del tronco es una lámina de frente al sol, con el ancho que tiene antes de girar con su árbol', () => {
    expect(sombra).toMatch(/if \(aParte > \.5\) p\.x = 0\.;[\s\S]*if \(aParte > \.5\) vMundo\.xz \+= ladoDelSol\.xz \* position\.x \* radio \* sube \* nacio;/)
    const { attributes: { position: p, aParte } } = grupo.userData.grupos[0].cerca.userData.geometriaDeSombra
    const ancho = Math.max(...[...aParte.array.keys()].filter((i) => aParte.getX(i) === MADERA).map((i) => p.getX(i)))
    expect(ancho).toBeLessThan(0.1)
  })
})
