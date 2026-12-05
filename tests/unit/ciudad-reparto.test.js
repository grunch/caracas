import { describe, it, expect } from 'vitest'
import { repartirDatos, HALO_M } from '../../src/ciudad-reparto.js'
import { partesDeCiudad } from '../../src/ciudad-pedido.js'
import { empacarTecho, prepararCasas } from '../../src/ciudad.js'
import { repartirEnBaldosas, LADO_BALDOSA_M } from '../../src/baldosas.js'
import { crearCoords } from '../../src/coords.js'
import { ALA, CALLE, CAMPOS_MARCO, CAMPOS_ALA } from '../../src/alas.js'

const plano = { ancho: 8000, alto: 8000, metro: 0.5, plaza: [4000, 4000] }
const coords = crearCoords(plano)
const aPixel = (x, z) => [x / plano.metro + plano.plaza[0], z / plano.metro + plano.plaza[1]]

/** Un sorteo fijo (para que la ciudad de prueba sea siempre la misma). */
function sorteo(semilla) {
  let s = semilla >>> 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32 }
}

/**
 * Una ciudad de prueba con cuadras pegadas a los bordes de las baldosas (x = 0, x = 512, z = 0, z = 512 m): filas
 * de casas medianeras, unas de patio con su marco y sus alas, otras simples; con historia, vuelos, paletas, casas
 * que mueren y nacen tarde. Las del borde miran a su vecina del otro lado para decidir dónde vuela el alero.
 */
function ciudadDePrueba() {
  const azar = sorteo(422)
  const vertices = [], techos = [], vida = [], historia = [], vuelos = [], paletas = [], marcos = [], alas = []
  const casa = (x0, z0, ancho, fondo) => {
    const t = techos.length / 4
    // una huella con un diente, para que la simplificación tenga algo que hacer
    const puntos = [[x0, z0], [x0 + ancho / 2, z0 - 0.2], [x0 + ancho, z0], [x0 + ancho, z0 + fondo], [x0, z0 + fondo]]
    techos.push(vertices.length / 2, puntos.length, empacarTecho({ pisos: 1 + Math.floor(azar() * 2), estilo: Math.floor(azar() * 5) }), Math.floor(azar() * 60000))
    for (const [x, z] of puntos) vertices.push(...aPixel(x, z))
    const nace = Math.floor(azar() * 3), muere = azar() < 0.2 ? nace + 2 : 0
    vida.push(nace + 8 * muere)
    for (let e = 0; e < 6; e++) historia.push(Math.floor(azar() * 5) + 16 * (1 + Math.floor(azar() * 2)))
    vuelos.push(azar() < 0.3 ? 40 : 255)
    paletas.push(Math.floor(azar() * 3))
    if (azar() < 0.5) {
      // de patio: frente, lateral y patio, en el marco de la cuadra (en píxeles, como los trae el pak)
      const [ox, oy] = aPixel(x0, z0)
      const [a, f] = [ancho / plano.metro, fondo / plano.metro]
      const primera = alas.length / CAMPOS_ALA
      alas.push(ALA.FRENTE, 0, 0, a, 8, ALA.LATERAL_IZQ, 0, 8, 6, f, ALA.PATIO, 6, 8, a, f)
      marcos.push(t, ox, oy, 1, 0, a, f, azar() < 0.3 ? CALLE.DER : 0, 14, primera, 3)
    }
  }
  for (const [cx, cz] of [[0, 0], [512, 0], [0, 512], [-512, 0], [512, 512]]) {
    // dos filas de casas espalda con espalda que cruzan el borde vertical de la baldosa, y una que cruza el horizontal
    for (const fila of [-25, 0]) {
      let x = cx - 40
      while (x < cx + 40) { const ancho = 7 + azar() * 6; casa(x, cz + fila, ancho, 25); x += ancho }
    }
    for (let z = cz - 30; z < cz + 30; z += 9) casa(cx + 45, z, 18, 9)
  }
  // una casa sola, lejos, y una sin huella (dos vértices)
  casa(1400, 1400, 10, 20)
  techos.push(vertices.length / 2, 2, empacarTecho({ pisos: 1, estilo: 0 }), 9)
  vertices.push(...aPixel(-900, 0), ...aPixel(-890, 0))
  vida.push(1); historia.push(16, 16, 16, 16, 16, 16); vuelos.push(255); paletas.push(0)
  return {
    vertices: new Float32Array(vertices), techos: new Uint32Array(techos), vida: new Uint32Array(vida),
    historia: new Uint8Array(historia), vuelos: new Uint8Array(vuelos), paletas: new Uint8Array(paletas),
    marcos: new Float32Array(marcos), alas: new Float32Array(alas),
  }
}

const datos = ciudadDePrueba()
const casasConHuella = (d) => prepararCasas(d, coords).casas.filter((c) => c.huella).length

/** Lo que entregan los workers, por baldosa y pase: cada atributo, los índices y los tramos de vida. */
function entregado(mensajes) {
  const porClave = new Map()
  for (const { baldosa } of mensajes.filter((m) => m.baldosa)) porClave.set(`${baldosa.id}|${baldosa.pase}`, baldosa)
  return porClave
}

/** La ciudad como la levantaban los workers antes: cada uno con el pak entero, `parte` de `de`. */
const antes = (de, primera) => entregado(Array.from({ length: de }, (_, parte) => [...partesDeCiudad({ datos, plano, primera, parte, de })]).flat())
/** Y ahora: cada uno con sus baldosas y el halo de sus vecinas. */
const ahora = (de, primera, opciones) => entregado(repartirDatos(datos, coords, de, opciones)
  .flatMap(({ datos: suyos, baldosas }) => [...partesDeCiudad({ datos: suyos, plano, primera, baldosas })]))

function igualesBaldosaPorBaldosa(a, b) {
  expect([...b.keys()].sort()).toEqual([...a.keys()].sort())
  for (const [clave, baldosa] of a) {
    const otra = b.get(clave)
    expect(otra.tramos, clave).toEqual(baldosa.tramos)
    expect(otra.paquete.indices, clave).toEqual(baldosa.paquete.indices)
    expect(otra.paquete.esfera, clave).toEqual(baldosa.paquete.esfera)
    for (const [nombre, arreglo] of Object.entries(baldosa.paquete.atributos)) expect(otra.paquete.atributos[nombre], `${clave} ${nombre}`).toEqual(arreglo)
  }
}

// cada comparación levanta la ciudad de prueba dos veces (~0,5 s solo; con la suite entera en una máquina cargada,
// más de los 5 s por omisión)
describe('repartirDatos: cada worker, sus baldosas con el halo de las vecinas', { timeout: 30_000 }, () => {
  it('la ciudad de prueba cruza bordes de baldosa (si no, el test no prueba nada)', () => {
    const baldosas = repartirEnBaldosas(prepararCasas(datos, coords).casas)
    expect(baldosas.length).toBeGreaterThanOrEqual(8)
    expect(LADO_BALDOSA_M).toBe(512)
  })

  for (const de of [2, 3, 4]) {
    it(`entre ${de} workers, la geometría sale idéntica a la de antes, baldosa por baldosa y pase por pase`, () => {
      igualesBaldosaPorBaldosa(antes(de, 1), ahora(de, 1))
    })
  }

  it('sin época primera, también idéntica', () => {
    igualesBaldosaPorBaldosa(antes(3, null), ahora(3, null))
  })

  it('cada baldosa le toca a una sola parte, en el orden de antes (las de la plaza primero)', () => {
    const partes = repartirDatos(datos, coords, 3)
    const ids = partes.map((p) => p.baldosas.map((b) => b.id))
    const todas = repartirEnBaldosas(prepararCasas(datos, coords).casas).map((b) => b.id)
    expect(ids).toEqual([0, 1, 2].map((parte) => todas.filter((_, k) => k % 3 === parte)))
  })

  it('cada parte lleva menos que el pak entero: sus casas y las del halo', () => {
    const partes = repartirDatos(datos, coords, 4)
    const total = casasConHuella(datos)
    for (const { datos: suyos, baldosas } of partes) {
      const propias = baldosas.reduce((s, b) => s + b.numeros.length, 0)
      const llevadas = suyos.techos.length / 4
      expect(llevadas).toBeGreaterThanOrEqual(propias)
      expect(llevadas).toBeLessThan(total)
    }
    // el halo existe: alguna parte lleva casas que no levanta
    expect(partes.some(({ datos: suyos, baldosas }) => suyos.techos.length / 4 > baldosas.reduce((s, b) => s + b.numeros.length, 0))).toBe(true)
  })

  it('sin el halo, las casas del borde salen distintas (el halo hace falta)', () => {
    const sinHalo = ahora(4, 1, { halo: -Infinity })
    const con = antes(4, 1)
    const distintas = [...con].filter(([clave, b]) => {
      const otra = sinHalo.get(clave)
      return !otra || otra.paquete.indices.length !== b.paquete.indices.length
        || otra.paquete.atributos.position.some((v, k) => v !== b.paquete.atributos.position[k])
    })
    expect(distintas.length).toBeGreaterThan(0)
    expect(HALO_M).toBeGreaterThanOrEqual(6)
  })

  it('los marcos y las alas de cada parte apuntan a sus propias casas', () => {
    for (const { datos: suyos } of repartirDatos(datos, coords, 3)) {
      const n = suyos.techos.length / 4
      expect(suyos.vida).toHaveLength(n)
      expect(suyos.historia).toHaveLength(n * 6)
      expect(suyos.vuelos).toHaveLength(n)
      expect(suyos.paletas).toHaveLength(n)
      for (let k = 0; k < suyos.marcos.length; k += CAMPOS_MARCO) {
        expect(suyos.marcos[k]).toBeLessThan(n)
        expect((suyos.marcos[k + 9] + suyos.marcos[k + 10]) * CAMPOS_ALA).toBeLessThanOrEqual(suyos.alas.length)
      }
    }
  })

  it('una sola parte: el pak como vino, sin copiarlo', () => {
    const [{ datos: suyos, baldosas }] = repartirDatos(datos, coords, 1)
    expect(suyos).toBe(datos)
    expect(baldosas).toBeNull()
  })

  it('sin las partes opcionales (la ciudad de demostración), también reparte', () => {
    const { vertices, techos } = datos
    const partes = repartirDatos({ vertices, techos }, coords, 2)
    expect(partes.every((p) => !p.datos.vida && !p.datos.marcos)).toBe(true)
    const mensajes = partes.flatMap(({ datos: suyos, baldosas }) => [...partesDeCiudad({ datos: suyos, plano, baldosas })])
    const enteros = [0, 1].flatMap((parte) => [...partesDeCiudad({ datos: { vertices, techos }, plano, parte, de: 2 })])
    igualesBaldosaPorBaldosa(entregado(enteros), entregado(mensajes))
  })
})
