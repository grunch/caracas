import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { FICHAS_OESTE } from '../../src/oeste-fichas.js'

const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const geo = JSON.parse(texto('docs/ferrocarriles-georreferencia.json'))
const rieles = JSON.parse(texto('docs/evidencias/rieles.json'))
const pg = geo.paloGrande1891

describe('Palo Grande en 1891 contra los planos calzados (#273)', () => {
  it('las cuatro instalaciones son las del informe de 1891, con las mismas medidas que la ficha de evidencias', () => {
    const cita = rieles.tramos.find((t) => t.id === 'riel:gran-ferrocarril').cronologia.find((c) => c.fuentes.includes('gfv1891') && /taller/.test(c.dice)).cita
    expect(pg.instalaciones.map((i) => [i.id, i.largo_m, i.ancho_m])).toEqual([
      ['taller', 34, 20], ['almacen', 30, 10], ['cobertizo-locomotoras', 30, 16], ['almacen-mercancias', 100, 18],
    ])
    for (const i of pg.instalaciones) expect(cita).toContain(`${i.largo_m} × ${i.ancho_m} m`)
  })

  it('se midió cada plano que dibuja el patio, y ningún candidato sale de una mancha que no es rectangular', () => {
    expect(Object.keys(pg.planos)).toEqual(['1911', '1936', '1946'])
    for (const [anio, p] of Object.entries(pg.planos)) {
      expect(p.manchas.length, anio).toBeGreaterThan(0)
      for (const filas of Object.values(p.candidatos)) {
        for (const f of filas) {
          const m = p.manchas.find((x) => x.centro[0] === f.centro[0] && x.centro[1] === f.centro[1])
          expect(m.relleno, `${anio} ${f.centro}`).toBeGreaterThanOrEqual(0.75)
          expect(['candidato', 'parecido']).toContain(f.veredicto)
        }
      }
    }
  })

  it('solo el plano de 1911 tiene un edificio con las medidas del cobertizo; 1936 y 1946 no dibujan ninguno de los cuatro', () => {
    const cob = pg.planos['1911'].candidatos['cobertizo-locomotoras']
    expect(cob.map((f) => f.veredicto)).toEqual(['candidato'])
    expect(pg.planos['1911'].candidatos['almacen-mercancias'].map((f) => f.veredicto)).toEqual(['parecido'])
    expect(pg.planos['1911'].candidatos.almacen).toEqual([])
    for (const anio of ['1936', '1946']) for (const filas of Object.values(pg.planos[anio].candidatos)) expect(filas, anio).toEqual([])
  })

  it('las fichas lo cuentan sin levantar volúmenes ni dar por identificado un edificio', () => {
    const palo = FICHAS_OESTE['palo-grande']
    expect(palo.dudas).toMatch(/1891/)
    expect(palo.dudas).toMatch(/30 × 16 m/)
    expect(palo.dudas).not.toMatch(/\bes el cobertizo\b/)
    expect(palo.dudas).toMatch(/ninguno se levanta/)
    // la terminal del Gran Ferrocarril en Caracas era la de La Guaira (Cilento, p. 15)
    expect(FICHAS_OESTE['cano-amarillo'].textos.find(([e]) => e === 4)[1]).toMatch(/Gran Ferrocarril salía de esta misma estación/)
  })
})

import { patioPaloGrande } from '../../src/hitos/datos/ferrocarriles.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { RUTAS } from '../../src/trenes/rutas.js'
import { distanciaAPolilinea } from '../../tools/trenes-rutas-lib.mjs'

describe('Palo Grande en el visor (#273)', () => {
  const vertices = (epoca) => patioPaloGrande.partes
    .filter(p => p.nace <= epoca && (!p.muere || epoca < p.muere))
    .flatMap(p => p.triangulos.flat()).map(([a, b]) => [4800 + 2 * a, 8700 + 2 * b])

  it('marca las huellas rectangulares de Razetti solo en 1911, sin extrapolar el uso de 1891', () => {
    for (const m of pg.planos[1911].manchas.filter(m => m.relleno >= 0.75)) {
      const [x, y] = m.centro
      const r = m.angulo * Math.PI / 180
      const esquina = ([a, b]) => Math.abs(Math.abs((a-x)*Math.cos(r)+(b-y)*Math.sin(r))-m.largo_m)<0.2 &&
        Math.abs(Math.abs((b-y)*Math.cos(r)-(a-x)*Math.sin(r))-m.ancho_m)<0.2
      expect([1,2,3,4,5,6].filter(e => vertices(e).some(esquina))).toEqual([4])
    }
  })

  it('la placa circular de 1936 sigue en 1946 y queda fuera de la vía de paso', () => {
    const centro = [4846, 8666]
    for (const e of [1, 2, 3, 4, 5, 6]) {
      const borde = vertices(e).filter(([x,y]) => Math.abs(Math.hypot(x-centro[0], y-centro[1])-11)<0.01)
      expect(new Set(borde.map(String)).size >= 16).toBe(e >= 5)
    }
    for (const r of RUTAS.filter(r => r.linea === 'gran-ferrocarril' && r.epoca >= 5)) {
      expect(distanciaAPolilinea(centro, r.puntos)).toBeGreaterThan(13.5)
      expect(distanciaAPolilinea([4750,8690], r.puntos)).toBeGreaterThan(35)
      expect(r.puntos.at(-1)).toEqual([302,12454])
      expect(r.puntos.slice(-VIAS['bella-vista']['1936'][0].length)).toEqual(VIAS['bella-vista']['1936'][0])
    }
  })
})
