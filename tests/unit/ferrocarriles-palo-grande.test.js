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
