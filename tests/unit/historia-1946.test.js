import { it, expect } from 'vitest'
import { partesDeCiudad } from '../../tools/empacar-lib.mjs'
import { recortarCiudad } from '../../tools/muestra-lib.mjs'
import { repartirDatos } from '../../src/ciudad-reparto.js'
import { crearCoords } from '../../src/coords.js'
import { historiaEnEpoca, prepararCasas, paqueteDeGeometria, extruirTechos } from '../../src/ciudad.js'

const coords = crearCoords({ metro: 1, plaza: [0, 0] })
const ciudad = {
  vertices: [0,0, 8,0, 8,8, 0,8, 1050,0, 1060,0, 1060,8, 1050,8],
  techos: [[0,4,1,0,17], [4,4,1,0,53]], vida: [[1,0], [6,0]],
  historia: [Array(6).fill(16), Array(6).fill(17)],
}
const empacar = extra => Object.fromEntries(Object.entries(partesDeCiudad({ ...ciudad, ...extra })).map(([k,v]) => [k,v.datos]))

it('1946 viaja con su techo por recorte, reparto, etapas y atributos compactos', () => {
  const datos = empacar({ historia1946: [52, 33] })
  expect([...recortarCiudad(datos, [1000,0,1100,10]).historia1946]).toEqual([33])
  for (const p of repartirDatos(datos, coords, 2)) {
    expect([...p.datos.historia1946]).toEqual(Array.from(p.numeros, n => datos.historia1946[n]))
  }
  const [casa, nueva] = prepararCasas(datos, coords).casas
  expect(historiaEnEpoca(casa.historia, 5)).toEqual({ estilo: 0, pisos: 1 })
  expect(historiaEnEpoca(casa.historia, 6)).toEqual({ estilo: 4, pisos: 3 })
  expect(casa.etapas.map(e => [e.nace,e.muere,e.pisos])).toEqual([[1,6,1],[6,0,3]])
  expect(nueva.etapas[0]).toMatchObject({ nace: 6, pisos: 2 })
  const { aInfo } = paqueteDeGeometria(extruirTechos(datos, coords)).atributos
  expect(aInfo[3] >> 8).toBe(52)
  expect(aInfo[3] & 255).toBe(1)
})

it('los paquetes sin parte nueva siguen leyendo 1936 y se rechazan registros inválidos', () => {
  const [casa] = prepararCasas(empacar({}), coords).casas
  expect(historiaEnEpoca(casa.historia, 6)).toEqual(historiaEnEpoca(casa.historia, 5))
  for (const valores of [[16], [16, 0], [16, 256]]) {
    expect(() => empacar({ historia1946: valores })).toThrow(/1946/)
  }
})
