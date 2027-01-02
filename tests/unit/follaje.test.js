import { describe, test, expect } from 'vitest'
import { BROTE, copaDeHojas, materialDeFollaje, PARTE } from '../../src/graficos/follaje.js'
import { BORDE_HOJAS } from '../../src/graficos/hojas.js'
import { crearArboles, SE_RECOGE_DESDE } from '../../src/arboles.js'
import * as glsl from '../../tools/rendimiento/glsl-min.mjs'

describe('el árbol visto de cerca', () => {
  const g = copaDeHojas()
  const { position, normal, aParte, aRama, uv } = g.attributes
  const de = (parte) => [...aParte.array.keys()].filter((i) => aParte.array[i] === parte)

  test('cabe en el radio del árbol y en la altura que ya ocupa su copa', () => {
    for (let i = 0; i < position.count; i++) {
      expect(Math.hypot(position.getX(i), position.getZ(i))).toBeLessThanOrEqual(1)
      expect(position.getY(i)).toBeLessThanOrEqual(2.75)
      expect(position.getY(i)).toBeGreaterThanOrEqual(-0.35)
    }
  })

  test('no cuesta más que el ramaje anterior por ejemplar y siempre es el mismo', () => {
    expect(g.index.count / 3).toBeLessThanOrEqual(1000)
    expect(copaDeHojas().attributes.position.array).toEqual(position.array)
  })

  test('las normales son unitarias y cada hoja conoce el centro de su ramillete y su lugar en la lámina', () => {
    for (let i = 0; i < normal.count; i++) expect(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i))).toBeCloseTo(1)
    for (const i of de(PARTE.HOJAS)) {
      expect(Math.hypot(position.getX(i) - aRama.getX(i), position.getY(i) - aRama.getY(i), position.getZ(i) - aRama.getZ(i))).toBeLessThan(0.45)
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0)
      expect(uv.getX(i)).toBeLessThanOrEqual(1)
    }
  })

  test('el tronco se ensancha al pie, llega bajo tierra y se abre en ramas que alcanzan la copa', () => {
    const madera = de(PARTE.MADERA)
    const radioA = (y0, y1) => Math.max(...madera.filter((i) => position.getY(i) >= y0 && position.getY(i) <= y1).map((i) => Math.hypot(position.getX(i), position.getZ(i))))
    expect(radioA(-0.35, 0.05)).toBeGreaterThan(1.3 * radioA(0.4, 0.75))
    expect(radioA(1.4, 2.4)).toBeGreaterThan(0.4)
  })

  test('quedan ramilletes junto a la percha de las guacamayas y en los cuatro costados', () => {
    const hojas = de(PARTE.HOJAS)
    expect(hojas.some((i) => Math.hypot(aRama.getX(i), aRama.getZ(i)) < 0.3 && position.getY(i) > 2.35)).toBe(true)
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
      expect(hojas.filter((i) => aRama.getX(i) * sx > 0.2 && aRama.getZ(i) * sz > 0.2).length).toBeGreaterThan(20)
  })
})

describe('el material de las hojas', () => {
  const { material } = crearArboles({ datos: { n: 0, radio: [], nace: [] }, U: {} })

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
    const { index, attributes: { aParte, aRama, uv } } = copaDeHojas()
    const medio = [0, 1.75, 0], lejanias = []
    for (let k = 0; k < index.count; k += 6) {
      const i = index.getX(k)
      if (aParte.getX(i) !== PARTE.HOJAS) continue
      lejanias.push(Math.hypot(aRama.getX(i) - medio[0], aRama.getY(i) - medio[1], aRama.getZ(i) - medio[2]))
    }
    expect(lejanias.length).toBeGreaterThan(250)
    expect(lejanias).toEqual([...lejanias].sort((x, y) => y - x))
    for (let i = 0; i < uv.count; i++) if (aParte.getX(i) === PARTE.HOJAS) for (const t of [uv.getX(i), uv.getY(i)])
      expect(Math.abs(2 * t - 1)).toBeCloseTo(BORDE_HOJAS, 5)
  })

  test('el sol de las hojas se lee en cada vértice y no en cada píxel: la copa tiene muchas capas', () => {
    const { vertexShader, fragmentShader } = materialDeFollaje(material, null)
    expect(vertexShader).toContain('vSol = aParte > 3.5 ? solEn(vMundo + uSol * radio, uSol) : 1.;')
    expect(vertexShader).toContain('float solEn(vec3 mundo, vec3 N)')
    expect(vertexShader).not.toContain('gl_FragCoord')
    expect(fragmentShader).toContain('if (esHoja) sol = vSol;')
  })

  test('al acercarse, primero brotan las hojas y después se recogen las masas: la copa no se desinfla', () => {
    const brota = (cerca, demora) => Math.min(1, Math.max(0, cerca * BROTE.ritmo - BROTE.azar * demora))
    const medio = (cerca) => Array.from({ length: 101 }, (_, i) => brota(cerca, i / 100)).reduce((a, b) => a + b) / 101
    expect(medio(SE_RECOGE_DESDE)).toBeGreaterThan(0.75)
    expect(brota(0.7, 1)).toBe(1) // ninguna llega tarde
    expect(medio(0.02)).toBeLessThan(0.01) // y nada aparece de golpe en el borde del alcance
    const { vertexShader } = materialDeFollaje(material, null)
    expect(vertexShader).toContain(`cerca * ${BROTE.ritmo} - (aParte > 3.5 ? ${BROTE.azar} *`)
    expect(vertexShader).toContain(`vCerca = smoothstep(${SE_RECOGE_DESDE}, 1., cerca);`)
    expect(vertexShader).not.toContain('p -= n * vCerca')
  })

  test('avisa si el shader de los árboles cambió y ya no sabe dónde poner las hojas', () => {
    expect(() => materialDeFollaje({ ...material, uniforms: {}, vertexShader: 'void main() {}', fragmentShader: '' }, null)).toThrow(/follaje/)
  })
})
