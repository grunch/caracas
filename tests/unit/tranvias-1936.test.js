import { describe, expect, it } from 'vitest'
import { ejesDCN, tranviasDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { CIERRAN_ANTES_DE_1946, ejesSosa } from '../../src/hitos/datos/tranvias-red-1936.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

const METROS_POR_PX = 0.5
const largo = (eje) => eje.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - eje[i][0], y - eje[i][1]) * METROS_POR_PX, 0)
const distancia = ([x, y], [a, b]) => Math.hypot(x - a, y - b)
const cerca = (nombre, eje) => Math.min(...esquinas.filter((e) => e.nombre === nombre).flatMap(({ px }) => eje.map((q) => distancia(px, q))))

describe('la red de tranvías que dibuja Sosa hacia 1936-1937 (#274)', () => {
  it('entra en el mismo hito que los recorridos de Cilento', () => {
    for (const [nombre, eje] of Object.entries(ejesSosa)) expect(ejesDCN[nombre], nombre).toBe(eje)
  })

  it('pasa a menos de 10 m de las esquinas rotuladas en el plano', () => {
    const paradas = {
      avOeste: ['La Torre', 'Principal', 'El Conde', 'Piñango', 'Muñoz'],
      canoAmarillo: ['Padre Sierra', 'Muñoz', 'Solís'],
      catia: ['Solís', 'Camino Nuevo'],
      avEste: ['El Cují', 'Ña Romualda', 'Manduca', 'Ferrenquín', 'Alcabala'],
      sanJose: ['San Lorenzo', 'Santa Isabel', 'San Luis', 'San Miguel', 'Crucecita', 'San Ramón', 'Socorro', 'Plaza López', 'Socarrás', 'Salvador de León'],
      reducto: ['Miracielos', 'Los Cipreses'],
      guayabal: ['Las Piedras', 'El Venado', 'Guayabal'],
    }
    for (const [eje, nombres] of Object.entries(paradas)) for (const nombre of nombres) {
      expect(cerca(nombre, ejesSosa[eje]), `${eje}: ${nombre}`).toBeLessThanOrEqual(20)
    }
  })

  it('cada línea empalma con el resto de la red', () => {
    const alTramo = ([x, y], [a, b], [c, d]) => {
      const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
      return distancia([x, y], [a + t * (c - a), b + t * (d - b)])
    }
    for (const [nombre, eje] of Object.entries(ejesSosa)) {
      const otros = Object.entries(ejesDCN).filter(([n]) => n !== nombre).map(([, e]) => e)
      const separacion = Math.min(...[eje[0], eje.at(-1)].flatMap((p) => otros.flatMap((e) => e.slice(1).map((q, i) => alTramo(p, e[i], q)))))
      expect(separacion, nombre).toBeLessThanOrEqual(1)
    }
  })

  it('el registro de la red vial tampoco las da por existentes en 1946', async () => {
    const { tramos } = await registroDelProyecto()
    for (const nombre of Object.keys(ejesDCN)) {
      const años = tramos.find((t) => t.id === `electrico:${nombre}`).etapas.filter((e) => e.estado === 'existente').map((e) => e.anio)
      expect(años, nombre).toEqual(CIERRAN_ANTES_DE_1946.includes(nombre) ? [1936] : [1936, 1946])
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
