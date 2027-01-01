import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, test } from 'vitest'
import { Vector3 } from 'three'
import { decodificarPak } from '../../src/pak.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import { crearCapaEstatua } from '../../src/estatua/capa.js'
import { PASO_POS, TIPOS } from '../../src/estatua/malla.js'

// El escudo de la espalda del pedestal (specs/19-estatua-bolivar.md). El generador lo prueba tools/geo/tests/test_blason.py; aquí, que
// el sitio lo enseñe en las épocas que dice la configuración y que la malla que baja sea esa y no otra.
const CONFIG = JSON.parse(readFileSync(new URL('../../tools/estatua/escudo-1836.json', import.meta.url), 'utf8'))
const METROS = 2.4, PIE = 0.312 // metros por unidad del modelo, y lo que su cero queda sobre el pie de las gradas (tools/estatua/medidas.py)

/**
 * El pedestal que baja el sitio, como lo ve quien está justo detrás, en unidades del modelo: `u` crece hacia su derecha (el oeste), `z`
 * hacia arriba y `y` hacia él. Un vértice por posición: la malla los repite en cada canto vivo.
 */
function pedestalDesdeAtras(nivel) {
  const crudo = gunzipSync(readFileSync(new URL(`../../src/estatua/${nivel}.pak`, import.meta.url)))
  const { PedestalPos: p, PedestalInd } = decodificarPak(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength), TIPOS)
  const numero = new Map(), puntos = [], unico = []
  for (let i = 0; i < p.length; i += 4) {
    const clave = `${p[i]},${p[i + 1]},${p[i + 2]}`
    if (!numero.has(clave)) numero.set(clave, puntos.push([-p[i], p[i + 1], -p[i + 2]].map((v, e) => (v * PASO_POS) / METROS - (e === 1 ? PIE : 0))) - 1)
    unico.push(numero.get(clave))
  }
  return { puntos, ind: Array.from(PedestalInd, (i) => unico[i]) }
}

/** Las piezas sueltas de la malla: el centro y el tamaño de cada una. */
function piezasSueltas({ puntos, ind }) {
  const padre = puntos.map((_, i) => i)
  const raiz = (i) => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i }
  for (let t = 0; t < ind.length; t += 3) for (const k of [1, 2]) padre[raiz(ind[t + k])] = raiz(ind[t])
  const cajas = new Map()
  for (const i of new Set(ind)) {
    const r = raiz(i), c = cajas.get(r) ?? [[...puntos[i]], [...puntos[i]]]
    cajas.set(r, [c[0].map((v, e) => Math.min(v, puntos[i][e])), c[1].map((v, e) => Math.max(v, puntos[i][e]))])
  }
  return [...cajas.values()].map(([a, b]) => ({ centro: a.map((v, e) => (v + b[e]) / 2), mide: a.map((v, e) => b[e] - v) }))
}

/** Hasta dónde sale la malla en cada punto de esa ventana. */
function alturas({ puntos, ind }, { u0, u1, z0, z1, paso }) {
  const ancho = Math.round((u1 - u0) / paso) + 1, alto = Math.round((z1 - z0) / paso) + 1, sale = new Float32Array(ancho * alto)
  const celda = ([u, z, y]) => [(u - u0) / paso, (z - z0) / paso, y]
  for (let t = 0; t < ind.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => celda(puntos[ind[t + k]]))
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(area) < 1e-9) continue
    const de = (e) => Math.max(0, Math.ceil(Math.min(a[e], b[e], c[e]))), hasta = (e, tope) => Math.min(tope - 1, Math.floor(Math.max(a[e], b[e], c[e])))
    for (let j = de(1); j <= hasta(1, alto); j++) for (let i = de(0); i <= hasta(0, ancho); i++) {
      const v = ((i - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (j - a[1])) / area, w = ((b[0] - a[0]) * (j - a[1]) - (i - a[0]) * (b[1] - a[1])) / area
      if (v >= 0 && w >= 0 && v + w <= 1) sale[j * ancho + i] = Math.max(sale[j * ancho + i], a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]))
    }
  }
  return (u, z) => sale[Math.round((z - z0) / paso) * ancho + Math.round((u - u0) / paso)]
}

/** La cara de la chapa, que es convexa (`cara` en tools/estatua/blason.py). Los cuarteles van hundidos en ella. */
const cara = (u) => 0.77 + 0.0197 * (1 - (u / 0.108) ** 2)
const entre = (v, a, b) => v > a && v < b
const letras = (texto) => texto.replaceAll(' ', '').length

describe('el escudo de 1836 en el visor', () => {
  test('la configuración tiene una fila por cada época con plano, en su orden', () => {
    expect(CONFIG.epocas.map((e) => e.ano)).toEqual(AÑOS_DE_EPOCA.slice(1)) // 1578 es un croquis: no tiene plaza que mirar
  })

  test('hay relieve justo en las épocas en que el sitio levanta la estatua', () => {
    for (const { ano, relieve } of CONFIG.epocas) {
      const epoca = AÑOS_DE_EPOCA.indexOf(ano), pedidos = []
      const capa = crearCapaEstatua({ U: { uEstatua: { value: 0 } }, centro: { x: 0, z: 0 }, eje: [1, 0], cargar: (nivel) => { pedidos.push(nivel); return new Promise(() => {}) } })
      capa.actualizar({ posicion: new Vector3(10, 0, 0), fov: 35, zoom: 1, de: epoca, a: epoca, estable: true, levantada: true })
      expect(pedidos.length > 0, `${ano}`).toBe(relieve !== null)
    }
  })
})

describe('el escudo que trae la malla de cerca', () => {
  const malla = pedestalDesdeAtras('cerca')

  test('la gavilla, a la izquierda de quien mira, lleva una espiga por provincia', () => {
    const sale = alturas(malla, { u0: -0.095, u1: 0, z0: 0.7, z1: 0.82, paso: 0.0002 })
    // por el abanico que pasa por el medio de las espigas: cuántas veces asoma del fondo del cuartel
    const asoma = Array.from({ length: 1801 }, (_, i) => {
      const a = ((i - 900) * Math.PI) / 1800, u = -0.047 + 0.03 * Math.sin(a)
      return sale(u, 0.7678 + 0.0335 * Math.cos(a)) > cara(u) - 0.003
    })
    expect(asoma.filter((s, i) => s && !asoma[i - 1])).toHaveLength(CONFIG.espigas)
  })

  test('el lema y las dos fechas llevan todas sus letras, cada una en su cinta', () => {
    const sueltas = piezasSueltas(malla).filter(({ centro, mide }) => centro[2] > 0.755 && mide[0] < 0.02 && mide[1] < 0.03)
    const cuantas = (u0, u1, z0, z1) => sueltas.filter(({ centro: [u, z] }) => entre(u, u0, u1) && entre(z, z0, z1)).length
    expect(cuantas(-0.06, 0.06, 0.515, 0.545)).toBe(letras(CONFIG.lema))
    expect(cuantas(-0.115, -0.015, 0.465, 0.505)).toBe(letras(CONFIG.leyendas[0]))
    expect(cuantas(0.015, 0.115, 0.465, 0.505)).toBe(letras(CONFIG.leyendas[1]))
  })

  test('el caballo corre hacia la derecha de quien mira: la cola al aire de un lado, la mano baja del otro', () => {
    const sale = alturas(malla, { u0: -0.09, u1: 0.09, z0: 0.61, z1: 0.72, paso: 0.0005 })
    const altura = (desde, hasta) => {
      const q = []
      for (let u = desde; u < hasta; u += 0.0005) for (let z = 0.612; z < 0.705; z += 0.0005) if (sale(u, z) > cara(u) - 0.0008) q.push(z)
      return q.reduce((s, z) => s + z, 0) / q.length
    }
    expect(altura(-0.083, -0.055)).toBeGreaterThan(0.64)
    expect(altura(0.045, 0.083)).toBeLessThan(0.63)
  })
})
