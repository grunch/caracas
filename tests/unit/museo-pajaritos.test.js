import { describe, test, expect } from 'vitest'
import { museoPajaritos, MARCO, FRANJA, ALTO_M } from '../../src/hitos/datos/museo-pajaritos.js'
import { universidad, RECINTO } from '../../src/hitos/datos/universidad.js'
import { sanFrancisco } from '../../src/hitos/datos/san-francisco.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_MUSEO_PAJARITOS } from '../../src/museo-pajaritos-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS_MUSEO_PAJARITOS } from '../../src/museo-pajaritos-fichas.js'
import { crearCoords } from '../../src/coords.js'
import { readFileSync } from 'node:fs'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))

// Lo leído en los planos DCN (docs/museo-pajaritos-georreferencia.json), en píxeles del mosaico de 1936.
const LECTURAS = {
  franja: [8731, 7377], // el medio de la franja rayada en 1946, en blanco en 1936
  pajaritos: [8744.8, 7446.6], // el cruce de Pajaritos (tools/geo/esquinas/1936-esquinas.json)
  calleEste: [8768, 7360], // la calle del este (San Francisco–La Palma), frente a la franja
  claustro: [8690, 7330], // relleno de la Universidad, al oeste de la franja
}
// El borde del sur y del este de la manzana U1772-0202 del modelo, después del retiro de 1 m (informe de retiro de 1946).
const MANZANA = [[8785.84, 7201.89], [8790.37, 7202.47], [8769.75, 7325.05], [8761.36, 7323.64], [8738.54, 7437.16], [8481.99, 7384.81], [8524.5, 7136.43], [8788.57, 7188.3]]

const [planta] = museoPajaritos.planta
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
/** ¿Se cruzan dos polígonos convexos? (ejes separadores) */
function seCruzan(p, q) {
  for (const poli of [p, q]) {
    for (let i = 0; i < poli.length; i++) {
      const [x0, y0] = poli[i], [x1, y1] = poli[(i + 1) % poli.length]
      const n = [y0 - y1, x1 - x0]
      const proy = (r) => r.map(([x, y]) => x * n[0] + y * n[1])
      const [a, b] = [proy(p), proy(q)]
      if (Math.max(...a) <= Math.min(...b) + 1e-6 || Math.max(...b) <= Math.min(...a) + 1e-6) return false
    }
  }
  return true
}

function alturasEn(id, epoca) {
  const datos = construirHitos([museoPajaritos], coords)
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}

describe('la sede del Museo Boliviano en Pajaritos (#368)', () => {
  test('entra una sola vez a HITOS y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'museo-pajaritos')).toEqual([museoPajaritos])
    expect(validarHitos([museoPajaritos], PLANO)).toEqual([])
  })

  test('va alineado con la Universidad y la franja empieza donde termina su reserva', () => {
    expect(MARCO.eje).toEqual(universidad.eje)
    expect(FRANJA[0]).toBeGreaterThan(RECINTO.a1)
    expect(FRANJA[3]).toBeLessThanOrEqual(RECINTO.b1) // la misma calle de Pajaritos que cierra la Universidad
  })

  // El buscador (src/buscador/lugares.js) pone el pin y la cámara en el x/y del hito: el origen tiene que caer en
  // el museo, no en el frente de la Universidad (hallazgo de Codex en #518).
  test('el origen del hito, que es donde el buscador pone el pin, cae dentro de su planta', () => {
    expect(puntoEnPoligono([museoPajaritos.x, museoPajaritos.y], planta)).toBe(true)
    expect(metros([museoPajaritos.x, museoPajaritos.y], LECTURAS.franja)).toBeLessThan(2)
  })

  test('solo en 1946: el plano de marzo de 1936 deja el solar en blanco', () => {
    expect([museoPajaritos.nace, museoPajaritos.muere]).toEqual([6, 0])
    for (const epoca of [1, 2, 3, 4, 5]) expect(alturasEn('museo-pajaritos', epoca), `época ${epoca}`).toEqual([])
    expect(Math.max(...alturasEn('museo-pajaritos', 6))).toBeCloseTo(ALTO_M, 0)
  })

  test('la planta cubre la franja rayada y deja libres la calle, la Universidad y la esquina', () => {
    expect(puntoEnPoligono(LECTURAS.franja, planta)).toBe(true)
    for (const nombre of ['pajaritos', 'calleEste', 'claustro']) expect(puntoEnPoligono(LECTURAS[nombre], planta), nombre).toBe(false)
    // dentro de la manzana del modelo: no invade la calzada
    for (const v of planta) expect(puntoEnPoligono(v, MANZANA), `${v}`).toBe(true)
  })

  test('no pisa la iglesia de San Francisco ni la Universidad (planta ni reserva)', () => {
    for (const p of [...sanFrancisco.planta, ...sanFrancisco.suprime]) expect(seCruzan(planta, p)).toBe(false)
    for (const p of [...universidad.planta, ...universidad.suprime, ...(universidad.plantaPorEpoca ?? []).flatMap((e) => e.poligonos)]) {
      expect(seCruzan(planta, p)).toBe(false)
    }
  })

  test('R13: la manzana del convento ya está retirada desde 1889, así que no queda ninguna bajo el museo', () => {
    const tabla = leer('docs/manzanas-hitos.json')
    const e1946 = tabla.epocas.find((e) => e.año === 1946)
    expect(e1946.retiradas.map((r) => r.id)).toContain('U1772-0202')
  })

  test('15 × 40,5 m: lo que mide la franja del plano de 1946', () => {
    const [v0, v1, v2] = planta
    const lados = [metros(v0, v1), metros(v1, v2)].sort((a, b) => a - b)
    expect(lados[0]).toBeCloseTo(15, 1)
    expect(lados[1]).toBeCloseTo(40.5, 1)
  })
})

describe('la marca y la ficha: en obras en 1936, museo en 1946', () => {
  const marca = MARCAS.find((m) => m.id === 'museo-pajaritos')

  test('la marca entra una vez, apunta a su hito y pasa la validación', () => {
    expect(MARCAS_MUSEO_PAJARITOS).toEqual([marca])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe('museo-pajaritos')
    expect(puntoEnPoligono([marca.x, marca.y], planta)).toBe(true)
  })

  test('nace en 1936 con el nombre de la obra y en 1946 es el museo', () => {
    const [normal] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(vivaEn(normal, 4)).toBe(false)
    expect(nombreEn(normal, 5).nombre).toBe('Nueva sede del Museo Boliviano')
    expect(nombreEn(normal, 5).nota).toMatch(/En obras/)
    expect(nombreEn(normal, 5).nota).toMatch(/19 de abril de 1936/)
    expect(nombreEn(normal, 6).nombre).toBe('Museo Boliviano')
  })

  test('en 1936 queda su límite R9 «solar vacío» (#566: el rótulo va sobre la franja en blanco), y en 1946 ninguno', () => {
    const en = (año) => leer(`specs/reglas/limites-${año}.json`).marcas.filter((l) => l.elemento === 'museo-pajaritos')
    const [l36] = en(1936)
    expect(l36.regla).toBe('R9')
    expect(l36.tipo).toBe('solar vacío')
    expect(l36.evidencia).toMatch(/en blanco/)
    expect(en(1946)).toEqual([])
  })

  test('la ficha cita la fuente, la fecha y lo estimado, en el texto visible', () => {
    const ficha = FICHAS_MUSEO_PAJARITOS['museo-pajaritos']
    expect(ficha.textos.map(([desde]) => desde)).toEqual([5, 6])
    const [[, t5], [, t6]] = ficha.textos
    expect(t5).toMatch(/Carlos Raúl Villanueva/)
    expect(t5).toMatch(/24 de julio de 1934/)
    expect(t5).toMatch(/19 de abril de 1936/)
    expect(t5).toMatch(/en blanco/)
    expect(t6).toMatch(/dos plantas/)
    expect(t6).toMatch(/estimación/)
    expect(ficha.dudas).toMatch(/sin autor|no trae autor/)
    expect(marca.fuente).toContain('fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano')
    expect(museoPajaritos.verificar.join(' ')).toMatch(/10 m/)
  })
})
