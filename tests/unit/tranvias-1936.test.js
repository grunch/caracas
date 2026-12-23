import { describe, expect, it } from 'vitest'
import { ejesDCN, tranviasDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { CIERRAN_ANTES_DE_1946, ejesSosa } from '../../src/hitos/datos/tranvias-red-1936.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

const METROS_POR_PX = 0.5
const largo = (eje) => eje.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - eje[i][0], y - eje[i][1]) * METROS_POR_PX, 0)
const px = (nombre) => esquinas.find((e) => e.nombre === nombre).px
const distancia = ([x, y], [a, b]) => Math.hypot(x - a, y - b)

describe('la red de tranvías que dibuja Sosa hacia 1936-1937 (#274)', () => {
  it('entra en el mismo hito que los recorridos de Cilento', () => {
    for (const [nombre, eje] of Object.entries(ejesSosa)) expect(ejesDCN[nombre], nombre).toBe(eje)
  })

  it('pasa por las esquinas rotuladas en el plano', () => {
    const paradas = {
      avOeste: ['La Torre', 'Principal', 'El Conde', 'Piñango', 'Muñoz'],
      canoAmarillo: ['Padre Sierra', 'Muñoz', 'Solís'],
      catia: ['Solís', 'Camino Nuevo'],
      avEste: ['El Cují', 'Ña Romualda', 'Manduca', 'Ferrenquín', 'Alcabala'],
      sanJose: ['San Lorenzo', 'Santa Isabel', 'San Luis', 'San Miguel', 'Crucecita', 'San Ramón', 'Socorro', 'Plaza López', 'Socarrás', 'Salvador de León'],
      reducto: ['Reducto', 'Miracielos'],
      guayabal: ['Las Piedras', 'El Venado', 'Guayabal'],
    }
    for (const [eje, nombres] of Object.entries(paradas)) for (const nombre of nombres) {
      const p = px(nombre)
      expect(Math.min(...ejesSosa[eje].map((q) => distancia(p, q))), `${eje}: ${nombre}`).toBeLessThanOrEqual(6)
    }
  })

  it('cada línea empalma con el resto de la red', () => {
    const vertices = (sin) => Object.entries(ejesDCN).filter(([n]) => n !== sin).flatMap(([, e]) => e)
    for (const [nombre, eje] of Object.entries(ejesSosa)) {
      const otros = vertices(nombre).map(String)
      expect(eje.some((p) => otros.includes(String(p))), nombre).toBe(true)
    }
  })

  it('en 1946 no quedan Catia, San José ni El Paraíso', () => {
    expect([...CIERRAN_ANTES_DE_1946].sort()).toEqual(['avParaiso', 'catia', 'paraiso', 'sanJose'])
    const [comun, cerradas] = [0, 6].map((muere) => tranviasDCN.partes.find((p) => p.muere === muere))
    const area = (parte) => parte.triangulos.reduce((s, [[a, b], [c, d], [e, f]]) => s + Math.abs((c - a) * (f - b) - (e - a) * (d - b)) / 2, 0)
    // dos cabezas de 7 cm por metro de eje, salvo los ingletes de los codos
    const cierran = CIERRAN_ANTES_DE_1946.reduce((s, n) => s + largo(ejesDCN[n]), 0)
    expect(area(cerradas) / (cierran * 0.14)).toBeCloseTo(1, 1)
    expect(area(comun)).toBeGreaterThan(area(cerradas))
  })

  it('declara la fecha dudosa del plano y lo que no se dibuja', () => {
    expect(tranviasDCN.fuente).toContain('Sosa')
    expect(tranviasDCN.verificar.join(' ')).toMatch(/1937[\s\S]*túnel/)
  })
})
