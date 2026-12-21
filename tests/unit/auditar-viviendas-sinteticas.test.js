/**
 * T82.G00.2 (#821): cuatro viviendas sintéticas pasan por las funciones reales del pipeline y del visor —la heredada,
 * la reformada, la retirada (y la recortada) y la que cambia entre 1936 y 1946— y se nombra la PRIMERA etapa que
 * pierde cada dato. Estos tests documentan el contrato actual: no lo corrigen (eso es T82.G03.1 y T82.G03.2). Si uno
 * falla después de G03, es porque el contrato cambió: actualizar el test y docs/auditoria-viviendas.md juntos.
 */
import { describe, it, expect } from 'vitest'
import { gunzipSync } from 'node:zlib'
import { integrarManzanasEpoca } from '../../tools/manzanas-1843-lib.mjs'
import { integrarManzanas1772 } from '../../tools/manzanas-1772-lib.mjs'
import { partesDeCiudad, empacarHistorias } from '../../tools/empacar-lib.mjs'
import { codificarPak } from '../../tools/pak.mjs'
import { decodificarPak } from '../../src/pak.js'
import { historiaEnEpoca, empacarHistoria } from '../../src/ciudad.js'
import { etapasDe } from '../../src/techos.js'
import { VERTICE_COMUN } from '../../src/shader/vertice.js'
import { ALA } from '../../src/alas.js'
import { registrosDeJson, registrosDePak, trazarCasa, primeraEtapaQuePierde, TIPOS_DEL_PAK } from '../../tools/auditar-viviendas-lib.mjs'

const PLANO = { metro: 0.5, plaza: [1000, 1000] }
const byte = (estilo, pisos) => estilo + 16 * pisos
const COL1 = byte(0, 1), REP1 = byte(1, 1), GUZ1 = byte(2, 1), ECL2 = byte(3, 2), MOD3 = byte(4, 3)
const REFORMA = [COL1, COL1, REP1, GUZ1, ECL2, MOD3] // 1578 · 1772 · 1843 · 1889 · 1911 · 1936

// semillas de las casas sintéticas
const HEREDADA = 11, REFORMADA = 12, DEL_PLANO = 13, RETIRADA = 14, RECORTADA = 15, NUEVA = 16

const cuadrado = (cx, cy, l = 10) => [[cx, cy], [cx + l, cy], [cx + l, cy + l], [cx, cy + l]]

/**
 * La ciudad que sale de manzanas-1772 con: generadas de 1772 (paleta > 0, vida [1, 2], como las deja
 * integrarManzanas1772) y una casa del plano de 1936 con la historia de tools/geo/estilos.py (paleta 0).
 */
function ciudad1772({ fuente = false } = {}) {
  const casas = [
    { semilla: HEREDADA, x: 1000, vida: [1, 2], historia: Array(6).fill(COL1), paleta: 7, vuelo: 0 },
    { semilla: REFORMADA, x: 1030, vida: [1, 2], historia: REFORMA, paleta: 8, vuelo: 30 },
    { semilla: DEL_PLANO, x: 1060, vida: [fuente ? 1 : 2, 0], historia: REFORMA, paleta: 0, vuelo: 255 },
    { semilla: RETIRADA, x: 1090, vida: [1, 2], historia: Array(6).fill(COL1), paleta: 9, vuelo: 0 },
    { semilla: RECORTADA, x: 1120, vida: [1, 2], historia: Array(6).fill(COL1), paleta: 10, vuelo: 40 },
  ]
  const c = { vertices: [], techos: [], vida: [], historia: [], vuelos: [], paletas: [], marcos: [], alas: [] }
  casas.forEach((casa, k) => {
    const inicio = c.vertices.length / 2
    c.vertices.push(...cuadrado(casa.x, 1000).flat())
    c.techos.push([inicio, 4, Math.floor(casa.historia[5] / 16), casa.historia[5] % 16, casa.semilla])
    // en la fuente, la vida que la casa tendría si cada paso la heredara tal cual
    c.vida.push(fuente ? [casa.vida[0], 0] : casa.vida); c.historia.push(casa.historia); c.paletas.push(casa.paleta); c.vuelos.push(casa.vuelo)
    c.marcos.push([k, casa.x, 1000, 1, 0, 10, 10, 0, 3, c.alas.length, 2])
    c.alas.push([ALA.FRENTE, 0, 0, 10, 3], [ALA.PATIO, 3, 3, 10, 10])
  })
  return c
}

const indiceDe = (ciudad, semilla, epoca) => ciudad.techos.findIndex((t, i) => t[4] === semilla && ciudad.vida[i][0] < epoca && ciudad.vida[i][1] === epoca)
const huellaDe = (ciudad, i) => { const [inicio, n] = ciudad.techos[i]; return Array.from({ length: n }, (_, k) => ciudad.vertices.slice((inicio + k) * 2, (inicio + k) * 2 + 2)) }

/**
 * Las etapas del pipeline por las que pasan las casas, cada una con sus registros, y el pak que resulta. La primera,
 * «estilos», es la fuente: lo que cada casa debería leer en cada época. `hecha`: la última época que la etapa ya
 * procesó (una heredada solo se alarga hasta ahí; las épocas posteriores no se comparan todavía).
 */
function recorrer() {
  const etapas = []
  const anotar = (nombre, ciudad, hecha) => etapas.push({ nombre, ciudad, hecha, registros: registrosDeJson(ciudad, PLANO) })
  anotar('estilos', ciudad1772({ fuente: true }), 6)
  let ciudad = ciudad1772()
  anotar('manzanas-1772', ciudad, 1)
  ciudad = integrarManzanasEpoca(ciudad, [], 2).ciudad
  anotar('manzanas-1843', ciudad, 2)
  // en 1889 un hito retira la manzana de RETIRADA (specs/13, R13)
  const zona = { poligono: cuadrado(1085, 995, 20) }
  ciudad = integrarManzanasEpoca(ciudad, [], 3, { retiradas: [zona] }).ciudad
  anotar('manzanas-1889', ciudad, 3)
  // en 1911 el recinto de un hito recorta a RECORTADA (#491): sigue con la huella recortada
  const i = indiceDe(ciudad, RECORTADA, 4)
  const recortada = huellaDe(ciudad, i).map(([x, y]) => [x, Math.min(y, 1006)])
  ciudad = integrarManzanasEpoca(ciudad, [], 4, { recortadas: new Map([[i, recortada]]) }).ciudad
  anotar('retiro-1911', ciudad, 4)
  ciudad = integrarManzanasEpoca(ciudad, [], 5).ciudad
  anotar('retiro-1936', ciudad, 5)
  ciudad = integrarManzanasEpoca(ciudad, [], 6).ciudad
  anotar('retiro-1946', ciudad, 6)
  const crudo = gunzipSync(codificarPak(partesDeCiudad(ciudad)))
  const partes = decodificarPak(Uint8Array.from(crudo).buffer, TIPOS_DEL_PAK, () => {})
  etapas.push({ nombre: 'ciudad.pak', hecha: 6, registros: registrosDePak(partes, PLANO), partes })
  return etapas
}

const ETAPAS = recorrer()
const traza = (semilla) => trazarCasa(ETAPAS, (r) => r.semilla === semilla)

describe('la vivienda heredada (generada en 1772, sin reforma)', () => {
  const t = traza(HEREDADA)

  it('llega a 1946 y al pak con su estilo, pisos, paleta, vuelo y patio', () => {
    for (const e of [1, 2, 3, 4, 5, 6]) {
      expect(t.at(-1).epocas[e]).toEqual({ enPie: 1, estilo: 'colonial', pisos: 1, vuelo: 0, paleta: 7, patio: true })
      for (const campo of ['estilo', 'pisos', 'vuelo', 'paleta', 'patio']) expect(primeraEtapaQuePierde(t, e, campo)).toBe(null)
    }
  })
})

describe('la vivienda reformada', () => {
  it('generada y heredada: la primera herencia copia la época anterior encima de la reforma (manzanas-1843)', () => {
    const t = traza(REFORMADA)
    const en = (nombre) => t.find((x) => x.nombre === nombre)
    expect(en('estilos').epocas[2]).toMatchObject({ estilo: 'republicano', pisos: 1 })
    expect(en('manzanas-1843').epocas[2]).toMatchObject({ estilo: 'colonial', pisos: 1 })
    expect(primeraEtapaQuePierde(t, 2, 'estilo')).toBe('manzanas-1843')
    expect(primeraEtapaQuePierde(t, 3, 'estilo')).toBe('manzanas-1889')
    expect(primeraEtapaQuePierde(t, 4, 'pisos')).toBe('retiro-1911')
    expect(primeraEtapaQuePierde(t, 5, 'pisos')).toBe('retiro-1936')
    // en 1946 no hay posición propia: lee la de 1936, que ya pisó retiro-1936; la primera etapa que procesa 1946
    // (retiro-1946) es la primera que lo muestra
    expect(primeraEtapaQuePierde(t, 6, 'estilo')).toBe('retiro-1946')
    const c = ETAPAS.find((e) => e.nombre === 'retiro-1936').ciudad
    const k = c.techos.findIndex((x, i) => x[4] === REFORMADA && c.vida[i][1] === 6)
    expect(c.historia[k][5]).toBe(COL1)
    expect(t.at(-1).epocas[5]).toEqual({ enPie: 1, estilo: 'colonial', pisos: 1, vuelo: 30, paleta: 8, patio: true })
  })

  it('del plano de 1936 (paleta 0): cada paso de época la saca de su época, esté o no bajo una manzana nueva', () => {
    const t = traza(DEL_PLANO)
    expect(t[0].epocas[2]).toMatchObject({ enPie: 1, estilo: 'republicano' })
    expect(t.find((x) => x.nombre === 'manzanas-1843').epocas[2]).toEqual({ enPie: 0 })
    // manzanas-1772 reemplaza todo lo que estaba en pie en 1772 (reemplazarTodo)
    expect(primeraEtapaQuePierde(t, 1, 'estilo')).toBe('manzanas-1772')
    expect(primeraEtapaQuePierde(t, 2, 'estilo')).toBe('manzanas-1843')
    expect(primeraEtapaQuePierde(t, 3, 'estilo')).toBe('manzanas-1889')
    expect(primeraEtapaQuePierde(t, 4, 'estilo')).toBe('retiro-1911')
    expect(primeraEtapaQuePierde(t, 5, 'estilo')).toBe('retiro-1936')
    expect(primeraEtapaQuePierde(t, 6, 'estilo')).toBe('retiro-1946')
    // y del pak desaparece del todo
    expect(ETAPAS.at(-1).registros.filter((r) => r.semilla === DEL_PLANO)).toEqual([])
  })
})

describe('la vivienda retirada por un hito y la recortada', () => {
  it('la retirada termina en la época del hito (manzanas-1889) con sus datos de antes intactos', () => {
    const t = traza(RETIRADA)
    expect(t.at(-1).epocas[2]).toEqual({ enPie: 1, estilo: 'colonial', pisos: 1, vuelo: 0, paleta: 9, patio: true })
    expect(t.at(-1).epocas[3]).toEqual({ enPie: 0 })
    expect(primeraEtapaQuePierde(t, 3, 'estilo')).toBe('manzanas-1889')
    expect(primeraEtapaQuePierde(t, 2, 'estilo')).toBe(null)
  })

  it('la recortada sigue desde 1911 con la huella recortada, pero su alero pierde el vuelo (retiro-1911)', () => {
    const t = traza(RECORTADA)
    expect(t.at(-1).epocas[3]).toMatchObject({ enPie: 1, vuelo: 40 })
    expect(t.at(-1).epocas[4]).toMatchObject({ enPie: 1, estilo: 'colonial', vuelo: 0, paleta: 10, patio: true })
    expect(primeraEtapaQuePierde(t, 4, 'vuelo')).toBe('retiro-1911')
    expect(primeraEtapaQuePierde(t, 4, 'paleta')).toBe(null)
  })
})

describe('la casa nueva de una época', () => {
  it('nace colonial en todas las posiciones de la historia y con vuelo 0 (integrarManzanas1772)', () => {
    const marco = [1000, 1000, 1, 0, 10, 10, 0, 3]
    const casa = { huella: cuadrado(1000, 1000), pisos: 2, semilla: NUEVA, paleta: 3, marco, alas: [[ALA.FRENTE, 0, 0, 10, 3]] }
    const vacia = { vertices: [], techos: [], vida: [], historia: [], vuelos: [], paletas: [], marcos: [], alas: [] }
    const { ciudad } = integrarManzanas1772(vacia, [{ id: 'S', poligono: cuadrado(990, 990, 40), casas: [casa] }], { reemplazarTodo: true })
    expect(ciudad.historia).toEqual([Array(6).fill(byte(0, 2))])
    expect(ciudad.vuelos).toEqual([0])
    expect(ciudad.vida).toEqual([[1, 2]])
  })
})

// La lectura de la GPU: la función enEpoca del shader (src/shader/vertice.js) pasada a JS tal cual, línea por línea.
function enEpocaDelShader() {
  const cuerpo = VERTICE_COMUN.match(/vec2 enEpoca\(vec2 historia, float epoca, float ultimo\) \{([\s\S]*?)\n\s*\}/)[1]
  const js = cuerpo.replace(/\bfloat\b/g, 'let').replace(/historia\.x/g, 'historia[0]').replace(/historia\.y/g, 'historia[1]')
  const glsl = 'const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),floor=Math.floor,mod=(a,b)=>a-b*Math.floor(a/b),vec2=(a,b)=>({estilo:a,pisos:b});'
  return new Function('historia', 'epoca', 'ultimo = 0', glsl + js)
}

describe('la vivienda que cambia entre 1936 y 1946', () => {
  const conCambio = [...REFORMA, byte(4, 4)] // lo que haría falta: una séptima posición para 1946

  it('la parte base conserva seis bytes: el empaquetado rechaza una de siete', () => {
    expect(() => empacarHistorias([conCambio], 1)).toThrow(/6 épocas/)
    expect(empacarHistorias([REFORMA], 1)).toHaveLength(6)
  })

  it('el trazado de 1946 conserva los seis bytes anteriores', () => {
    const c = ETAPAS.find((e) => e.nombre === 'retiro-1936').ciudad
    const i = c.techos.findIndex((t, k) => t[4] === REFORMADA && c.vida[k][1] === 6)
    const { ciudad } = integrarManzanasEpoca(c, [], 6)
    const j = ciudad.techos.findIndex((t, k) => t[4] === REFORMADA && ciudad.vida[k][0] === 1 && ciudad.vida[k][1] === 0)
    expect(ciudad.historia[j]).toEqual(c.historia[i])
  })

  it('la CPU (historiaEnEpoca) y la GPU (enEpoca del shader) leen en 1946 el byte de 1936', () => {
    const enEpoca = enEpocaDelShader()
    const h = empacarHistoria(REFORMA)
    for (let e = 0; e <= 6; e++) expect(enEpoca(h, e)).toEqual(historiaEnEpoca(h, e))
    expect(historiaEnEpoca(h, 6)).toEqual({ estilo: 4, pisos: 3 })
    expect(enEpoca(h, 6)).toEqual(enEpoca(h, 5))
  })

  it('las etapas de la geometría (etapasDe) no parten la casa en 1946: sigue con la forma de 1936', () => {
    const etapas = etapasDe({ estilo: 4, pisos: 3, semilla: REFORMADA, nace: 1, muere: 0 }, REFORMA)
    expect(etapas.at(-1)).toMatchObject({ estilo: 4, pisos: 3, muere: 0 })
    expect(etapas.every((e) => e.nace <= 5)).toBe(true)
  })
})
