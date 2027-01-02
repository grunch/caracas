import { expect, test } from 'vitest'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'
import { plazaBolivarModelo } from '../../src/hitos/plaza-bolivar.js'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'
import { MAT, PUESTO_LEJOS } from '../../src/hitos/lienzo.js'
import { reflejoDeHito } from '../../src/graficos/reflejo.js'

function contar(parte) {
  const cuenta = new Map()
  const pintor = {
    en() { return this },
    siguiendo() { return this },
    geo(g, { mat }) {
      cuenta.set(mat, (cuenta.get(mat) ?? 0) + 1)
      g.dispose()
    },
  }
  plazaBolivarModelo(pintor, parte)
  return mat => cuenta.get(mat) ?? 0
}

test('el jardín identifica muebles, monumento y lámparas sin teñir el mercado ni los árboles', () => {
  for (const parte of plazaBolivar.partes) {
    const n = contar(parte)
    expect(n(MAT.LISTON)).toBe(parte.capa === 'jardin' ? 40 : 0)
    if (parte.capa === 'jardin') {
      expect(n(MAT.HIERRO)).toBeGreaterThan(32)
      expect(n(MAT.BRONCE)).toBeGreaterThan(0)
      expect(n(MAT.BASE_PETREA)).toBeGreaterThanOrEqual(7)
      expect(n(MAT.CRISTAL)).toBe(24)
      expect(n(MAT.CESPED)).toBe(8)
    }
    if (parte.capa === 'mercado') {
      // Cada puesto sustituible tiene cuatro postes, una mesa y dos lonas.
      expect(n(MAT.MADERA)).toBe(230)
      expect(n(PUESTO_LEJOS + MAT.MADERA)).toBe(10)
      expect(n(PUESTO_LEJOS + MAT.TOLDO)).toBe(4)
    }
    if (parte.capa === 'suelo') expect(n(MAT.LOSA)).toBe(parte.anio === 1772 ? 0 : parte.anio === 1889 ? 1 : 841)
  }
})

test('las tablas se reconocen con el mismo pigmento que el hierro', () => {
  const { capas } = crearPlazaBolivar({ anio: 1911, nivelDetalle: 'ciudad' })
  let tablas = 0
  capas.mobiliario.traverse(o => {
    if (!o.isMesh) return
    o.material.color.set(0)
    if (o.material.userData.superficie === 'liston') tablas++
  })
  expect(tablas).toBe(40)
})

test('el friso no se aplica a la losa ni a los metales y cada acabado tiene rugosidad propia', () => {
  const [celdas, acabados] = reflejoDeHito.split('vec2 acabadoHito')
  for (const m of [MAT.LISTON, MAT.HIERRO, MAT.BRONCE, MAT.BASE_PETREA, MAT.CRISTAL, MAT.LOSA]) {
    expect(celdas).not.toContain('es(' + m + '.0)')
    expect(acabados).toContain('es(' + m + '.0)')
  }
  expect(new Set(Object.values(MAT)).size).toBe(Object.keys(MAT).length)
})

test('las tres copas de época conservan dieciséis árboles de cinco racimos cada uno',()=>{
  expect(MAT.COPA_PLAZA).toBeGreaterThan(MAT.LOSA)
  for(const parte of plazaBolivar.partes.filter(p=>p.capa==='arbolado')){
    const n=contar(parte)
    expect(n(MAT.COPA_PLAZA)).toBe(16*5)
    expect(n(MAT.LISO)).toBe(16*6)
  }
})
