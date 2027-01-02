import { expect, it } from 'vitest'
import { plazaBolivar as plaza } from '../../src/hitos/datos/plaza-bolivar.js'
import { construirHitos } from '../../src/hitos/construir.js'
import { MAT, PUESTO_LEJOS } from '../../src/hitos/lienzo.js'

it('conserva los materiales del mercado y mide sus dos ejes en metros', () => {
  const coords = { metro: .5, aMundo: (x,y) => ({x:(x-plaza.x)/2,z:(y-plaza.y)/2}) }
  const d = construirHitos([plaza], coords)
  const tipos = new Set(), suelo = []
  for (let i=0; i<d.vidas.length/2; i++) {
    if (d.vidas[2*i] !== 1) continue
    const tipo = d.hitos[4*i+2]
    tipos.add(tipo)
    if (tipo === MAT.TIERRA_PLAZA) suelo.push(d.uvs[2*i],d.uvs[2*i+1])
  }
  expect(tipos).toEqual(new Set([MAT.TIERRA_PLAZA, MAT.TOLDO, MAT.MADERA, MAT.PIEDRA, MAT.CAL, MAT.TEJA,
    PUESTO_LEJOS + MAT.MADERA, PUESTO_LEJOS + MAT.TOLDO]))
  expect(Math.max(...suelo)-Math.min(...suelo)).toBeCloseTo(86)
  expect(d.uvs.every(Number.isFinite)).toBe(true)
})
