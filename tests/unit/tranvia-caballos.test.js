import { afterEach, describe, test, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { BoxGeometry, Matrix4 } from 'three'
import { decodificarPak } from '../../src/pak.js'
import { MALLAS, PASO_POS } from '../../src/tranvias-mov/modelo/malla.js'
import { TIPOS_1889, geometriaDelTiro, texturaDeHuesos } from '../../src/tranvias-mov/modelo/malla-1889.js'
import {
  ALERO_M, CABALLO_X_M, CABALLO_Y_M, CUADROS, ENTRE_CENTROS_M, FASES, GANCHO_M, HUESOS, LARGO_M, LARGO_TIRO_M, LETREROS,
  MEDIA_BATALLA_M, UNIDAD_HUESO, ZANCADA_M,
} from '../../src/tranvias-mov/modelo/datos-1889.js'
import { letreroDe, marchaDe, poseDelTiro } from '../../src/tranvias-mov/tiro.js'
import { crearDetalle } from '../../src/tranvias-mov/detalle.js'
import { crearMaterialCalle, crearMaterialDetalle } from '../../src/tranvias-mov/material-detalle.js'
import { DE_CABALLOS, ELECTRICO, TIRO } from '../../src/tranvias-mov/formas.js'
import { RUTAS } from '../../src/tranvias-mov/rutas.js'
import { MARCHA, estadoEn, planDeViaje } from '../../src/tranvias-mov/movimiento.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const leer = (nivel) => {
  const b = gunzipSync(readFileSync(fileURLToPath(new URL(`../../src/tranvias-mov/modelo/caballos-${nivel}.pak`, import.meta.url))))
  return decodificarPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), TIPOS_1889, (m) => { throw new Error(m) })
}
const puntos = (partes, malla) => {
  const a = partes[`${malla}Pos`]
  return Array.from({ length: a.length / 4 }, (_, k) => [0, 1, 2].map((c) => a[4 * k + c] * PASO_POS))
}
const caja = (ps) => [0, 1, 2].map((c) => ps.reduce(([a, b], p) => [Math.min(a, p[c]), Math.max(b, p[c])], [Infinity, -Infinity]))

/** Un vértice del tiro con las patas en la fase que toca: lo mismo que hace el shader. */
function movido(partes, k, andado) {
  const h = partes.TiroHue.subarray(4 * k, 4 * k + 4)
  const f = (((andado / ZANCADA_M + h[3] / 256) % 1) + 1) % 1 * CUADROS
  const hueso = (b) => [0, 1, 2].map((c) => {
    const en = (i) => partes.Huesos[3 * (HUESOS * (i % CUADROS) + b) + c] / UNIDAD_HUESO
    return en(Math.floor(f)) * (1 - (f % 1)) + en(Math.floor(f) + 1) * (f % 1)
  })
  const [x, y] = [partes.TiroPos[4 * k] * PASO_POS - CABALLO_X_M, partes.TiroPos[4 * k + 1] * PASO_POS]
  return [[h[0], 1 - h[2] / 255], [h[1], h[2] / 255]].reduce(([px, py], [b, peso]) => {
    const [g, dx, dy] = hueso(b)
    return [px + peso * (Math.cos(g) * x - Math.sin(g) * y + dx), py + peso * (Math.sin(g) * x + Math.cos(g) * y + dy)]
  }, [CABALLO_X_M, 0])
}

const cerca = leer('cerca')
const media = leer('media')

describe('el modelo de Blender del tranvía de caballos de 1889', () => {
  test('trae el coche, lo que se invierte, el tiro y los dos letreros, con índices en regla', () => {
    for (const m of [...MALLAS, 'Tiro', ...LETREROS.map((n) => `N${n}`)]) {
      const n = cerca[`${m}Pos`].length / 4
      expect(cerca[`${m}Ind`].length, m).toBeGreaterThan(300)
      expect(cerca[`${m}Ind`].reduce((a, b) => Math.max(a, b), 0), m).toBe(n - 1)
      expect(cerca[`${m}Nor`].length / 4).toBe(n)
    }
    expect(cerca.TiroHue.length).toBe(cerca.TiroPos.length)
    expect(cerca.Huesos.length).toBe(CUADROS * HUESOS * 3)
  })

  test('de cerca no pesa más que el eléctrico, y a media distancia cinco veces menos', () => {
    const tris = (p) => [...MALLAS, 'Tiro'].reduce((s, m) => s + p[`${m}Ind`].length / 3, 0)
    expect(tris(cerca)).toBeGreaterThan(80000)
    expect(tris(cerca)).toBeLessThan(140000)
    expect(tris(media)).toBeLessThan(tris(cerca) / 5)
  })

  test('mide lo que dicen sus medidas, es igual por los dos extremos y pisa el riel', () => {
    for (const p of [cerca, media]) {
      const [x, y, z] = caja(puntos(p, 'Coche'))
      expect(x[1] - x[0]).toBeCloseTo(LARGO_M, 1)
      expect(x[0]).toBeCloseTo(-x[1], 1)
      expect(z[0]).toBeCloseTo(-z[1], 1)
      expect(Math.abs(y[0])).toBeLessThan(0.04)
      expect(z[1] - z[0]).toBeLessThan(2.2)
    }
  })

  test('las ruedas giran sobre sus ejes', () => {
    const a = cerca.CochePos
    let marcados = 0
    for (let k = 0; k < a.length; k += 4) {
      const eje = (a[k + 3] & 0xffff) >> 8
      if (!eje) continue
      marcados++
      expect(Math.abs(a[k] * PASO_POS - (eje === 1 ? 1 : -1) * MEDIA_BATALLA_M)).toBeLessThan(0.35)
    }
    expect(marcados).toBeGreaterThan(500)
  })

  test('nadie toca el techo: el cochero va de pie debajo de la visera', () => {
    const cabezas = puntos(cerca, 'Frente').filter(([x]) => x > 1.4 && x < 1.85).map(([, y]) => y).filter((y) => y < ALERO_M + 0.05)
    expect(Math.max(...cabezas)).toBeLessThan(ALERO_M + 0.02)
    expect(Math.max(...cabezas)).toBeGreaterThan(ALERO_M - 0.3)
  })

  test('son dos caballos a la par, cada uno a un lado de la lanza y con su propio paso', () => {
    const ps = puntos(cerca, 'Tiro')
    for (const [k, lado] of [[0, -1], [1, 1]]) { // z: la derecha
      const fase = Math.round(FASES[k] * 256)
      const suyos = ps.filter((p, i) => cerca.TiroHue[4 * i + 3] === fase && cerca.TiroHue[4 * i] > 4 && p[1] < 0.9)
      const [, y, z] = caja(suyos)
      expect(Math.abs(y[0])).toBeLessThan(0.02) // pisa
      expect((z[0] + z[1]) / 2).toBeCloseTo(lado * CABALLO_Y_M, 1)
    }
    const [x] = caja(ps)
    expect(x[1]).toBeLessThan(LARGO_TIRO_M / 2 + 0.1)
    expect(x[0] + ENTRE_CENTROS_M).toBeGreaterThan(1.8) // hasta la mano del cochero, sin entrar más en el coche
  })
})

describe('el paso de los caballos', () => {
  const cascos = [0, 1].flatMap((caballo) => [8, 12, 16, 20].map((hueso) => {
    const indices = []
    for (let k = 0; k < cerca.TiroPos.length / 4; k++) {
      const [a, , peso, fase] = cerca.TiroHue.subarray(4 * k, 4 * k + 4)
      if (a === hueso && peso === 0 && fase === Math.round(FASES[caballo] * 256) && cerca.TiroPos[4 * k + 1] * PASO_POS < 0.012) indices.push(k)
    }
    return indices
  }))

  test('ningún casco se hunde, ni patina mientras pisa', () => {
    expect(cascos.every((c) => c.length > 4)).toBe(true)
    const paso = ZANCADA_M / 64
    for (const casco of cascos) {
      const planta = (andado) => casco.map((k) => movido(cerca, k, andado))
      let apoyado = 0
      for (let i = 0; i < 64; i++) {
        const [antes, despues] = [planta(i * paso), planta((i + 1) * paso)]
        expect(Math.min(...antes.map(([, y]) => y))).toBeGreaterThan(-0.03)
// apoyado: cada vértice de la suela está a su altura de reposo. Medio cuadro antes de pisar, el casco aún viene bajando
        const plano = (ps) => ps.every(([, y], k) => Math.abs(y - cerca.TiroPos[4 * casco[k] + 1] * PASO_POS) < 0.001)
        if (!plano(antes) || !plano(despues)) continue
        apoyado++
        // respecto del suelo: lo que retrocede en el cuerpo es lo que avanza el coche
        antes.forEach(([x], k) => expect(Math.abs(despues[k][0] + paso - x)).toBeLessThan(0.006))
      }
      expect(apoyado).toBeGreaterThan(20)
    }
  })

  test('siempre hay al menos dos patas de cada caballo en el suelo', () => {
    for (const suyos of [cascos.slice(0, 4), cascos.slice(4)]) {
      for (let i = 0; i < 32; i++) {
        const pisan = suyos.filter((c) => Math.min(...c.map((k) => Math.abs(movido(cerca, k, (i * ZANCADA_M) / 32)[1]))) < 0.02)
        expect(pisan.length).toBeGreaterThanOrEqual(2)
      }
    }
  })

  test('el ciclo llega a la textura sin perder valores', () => {
    const t = texturaDeHuesos(cerca.Huesos)
    expect([t.image.width, t.image.height]).toEqual([HUESOS, CUADROS])
    expect(t.image.data[4 * (HUESOS * 3 + 7)]).toBeCloseTo(cerca.Huesos[3 * (HUESOS * 3 + 7)] / UNIDAD_HUESO, 6)
    expect(geometriaDelTiro(cerca).attributes.aHue.itemSize).toBe(4)
  })

  test('parados, las patas vuelven al reposo de a poco', () => {
    expect(marchaDe(0)).toBe(0)
    expect(marchaDe(0.3)).toBeGreaterThan(0)
    expect(marchaDe(0.3)).toBeLessThan(1)
    expect(marchaDe(1.6)).toBe(1)
  })
})

describe('el tiro y su coche', () => {
  test('en recta va delante, a su distancia; en curva gira sobre el enganche', () => {
    const recta = poseDelTiro({ x: 10, z: 5 }, 0, { x: 10 + ENTRE_CENTROS_M, z: 5 })
    expect(recta.x).toBeCloseTo(10 + ENTRE_CENTROS_M)
    expect(recta.rumbo).toBeCloseTo(0)
    const curva = poseDelTiro({ x: 0, z: 0 }, 0, { x: 3.7, z: 0.8 })
    expect(curva.rumbo).toBeGreaterThan(0.2)
    const gancho = { x: curva.x + GANCHO_M * Math.cos(curva.rumbo), z: curva.z + GANCHO_M * Math.sin(curva.rumbo) }
    expect(gancho.x).toBeCloseTo(ENTRE_CENTROS_M + GANCHO_M)
    expect(gancho.z).toBeCloseTo(0)
  })

  test('al final de la línea el coche se queda y los caballos pasan al otro lado', () => {
    for (const ruta of RUTAS.filter((r) => r.año === 1889)) {
      const plan = planDeViaje(ruta)
      for (const fase of ['extremo', 'estacion']) {
        const f = plan.fases.find((x) => x.fase === fase)
        const [antes, despues] = [-0.01, 0.01].map((d) => estadoEn(plan, f.t0 + f.duracion / 2 + d))
        const lejos = (k) => Math.hypot(antes.vehiculos[k].x - despues.vehiculos[k].x, antes.vehiculos[k].y - despues.vehiculos[k].y) * METRO
        expect(lejos(1), `${ruta.id} ${fase}`).toBeLessThan(0.3)
        expect(lejos(0), `${ruta.id} ${fase}`).toBeGreaterThan(ENTRE_CENTROS_M)
        expect(antes.vehiculos[0].maniobra).toBeLessThan(0.01) // mientras, no se los ve
      }
    }
    expect(MARCHA.fundidoS).toBeGreaterThan(0)
  })

  test('cada línea lleva el letrero de la empresa que le da Morrison', () => {
    expect(letreroDe('caballos-este')).toBe('BOLIVAR')
    expect(letreroDe('caballos-este-2')).toBe('BOLIVAR')
    expect(letreroDe('caballos-sur')).toBe('CARACAS')
    expect(letreroDe('caballos-suroeste-2')).toBe('CARACAS')
    expect(letreroDe('caballos-noroeste')).toBe(null)
    expect(letreroDe('electrico-sur')).toBe(null)
  })
})

describe('el tranvía de caballos en el visor', () => {
  afterEach(() => vi.restoreAllMocks())
  const geo = () => new BoxGeometry(1, 1, 1)
  const tiro = () => Object.assign(geo(), { userData: { huesos: new Int16Array(HUESOS * CUADROS * 3) } })
  const NIVEL = { cerca: () => ({ Coche: geo(), Frente: geo(), Tiro: tiro(), NBOLIVAR: geo() }), media: () => ({ Coche: geo(), Frente: geo(), Tiro: tiro() }) }
  const coche = (mas = {}) => ({
    modelo: 'animal', ruta: 'r', numero: 'BOLIVAR', matriz: new Matrix4(), metros: 10, opacidad: 1, frente: 1, plaza: 0, andado: 0,
    tiro: { matriz: new Matrix4(), andado: 2, marcha: 0.5 }, ...mas,
  })
  const visibles = (d) => d.grupo.children.filter((m) => m.visible).map((m) => m.name).sort()
  const cuadro = (d, c) => { d.empezar(); const n = d.poner(c); d.terminar(); return n }

  test('baja sus mallas, no las del eléctrico, y dibuja el tiro con su paso', async () => {
    const cargar = vi.fn(async (nivel) => NIVEL[nivel]())
    const d = crearDetalle({ cargar })
    expect(cuadro(d, coche())).toBe(null)
    expect(cargar.mock.calls).toEqual([['media', 'animal'], ['cerca', 'animal']])
    await new Promise((listo) => setTimeout(listo))
    expect(cuadro(d, coche())).toBe('cerca')
    expect(visibles(d)).toEqual(['Coche', 'Frente', 'NBOLIVAR', 'Tiro'].map((m) => `tranvía de caballos cerca ${m}`)
      .concat('tranvía de caballos sombra', 'tranvía de caballos sombra del tiro'))
    const delTiro = d.grupo.children.find((m) => m.name.endsWith('cerca Tiro')).geometry.attributes.aTren
    expect([delTiro.getZ(0), delTiro.getW(0)]).toEqual([2, 0.5])
  })

  test('mientras los caballos cambian de punta, el coche sigue a la vista', async () => {
    const d = crearDetalle({ cargar: async (nivel) => NIVEL[nivel]() })
    cuadro(d, coche())
    await new Promise((listo) => setTimeout(listo))
    cuadro(d, coche({ frente: 0 }))
    expect(visibles(d)).toEqual(['tranvía de caballos cerca Coche', 'tranvía de caballos cerca NBOLIVAR', 'tranvía de caballos sombra'])
  })

  test('solo el shader del tiro lee los huesos', () => {
    const huesos = texturaDeHuesos(cerca.Huesos)
    const m = crearMaterialDetalle({}, TIRO, huesos)
    expect(m.uniforms.tHuesos.value).toBe(huesos)
    expect(m.vertexShader).toContain('aHue')
    for (const forma of [ELECTRICO, DE_CABALLOS]) {
      expect(crearMaterialDetalle({}, forma).vertexShader).not.toContain('aHue')
      for (const s of ['vertexShader', 'fragmentShader']) {
        expect(crearMaterialDetalle({}, forma)[s] + crearMaterialCalle({}, forma)[s] + crearMaterialCalle({}, TIRO)[s] + m[s]).not.toMatch(/undefined|NaN|\[object/)
      }
    }
  })
})
