// La máscara del suelo entra el borde de las manzanas bajo las casas (sinFranjaAlPie, #1087) para que no asome verde al
// pie de las fachadas. La guardia de la R13 lee esa misma máscara: sin descontar lo corrido, una casa angosta pegada a la
// calle «no estaba en una manzana» y su muerte, bien explicada, salía como falta.
import { describe, expect, it } from 'vitest'
import * as guardia from '../e2e/continuidad-r13.js'
import {
  EPOCAS_SUELO, codificar, distanciaFirmada, metaSueloManzanas, sinFranjaAlPie,
} from '../../tools/suelo-manzanas-lib.mjs'

const METRO = 0.5 // m por px del plano
const CAJA = [0, 0, 400, 400]
const MANZANA = [[100, 100], [300, 100], [300, 300], [100, 300]] // 100 × 100 m
const ANGOSTA = [[100, 150], [102.6, 150], [102.6, 170], [100, 170]] // 1,3 m de fondo contra el borde
const EN_LA_CALLE = [[90, 150], [96, 150], [96, 170], [90, 170]] // de 2 a 5 m afuera de la manzana

const crudo = distanciaFirmada([[MANZANA]], CAJA, { metro: METRO })
const publicado = sinFranjaAlPie(crudo, CAJA, [], { metro: METRO })
const meta = metaSueloManzanas({ caja: CAJA, ancho: crudo.ancho, alto: crudo.alto, manzanas: {} })
// 1772 se publica sin correr el borde; las demás, corridas, como hace tools/suelo-manzanas.mjs
const imagen = codificar(EPOCAS_SUELO.map(({ año }) => (año === 1772 ? crudo : publicado)))
const campo = { caja: CAJA, ancho: imagen.ancho, alto: imagen.alto, canales: imagen.canales, datos: imagen.datos }
const enSuSitio = (canal) => guardia.campoSinCorrer?.(campo, meta, canal) ?? campo

describe('la guardia de continuidad descuenta lo que la máscara corre el borde de las manzanas', () => {
  it('el índice dice cuánto entró el borde en cada época, y en 1772 nada', () => {
    expect(meta.borde_adentro_m).toEqual([0, 1.5, 1.5])
  })

  it('una casa angosta contra la calle está en su manzana, y una en la calle no', () => {
    const c = enSuSitio(1)
    expect(guardia.hayManzana(c, 1, guardia.texelDeCasa({ campo: c, canal: 1 }, ANGOSTA))).toBe(true)
    expect(guardia.hayManzana(c, 1, guardia.texelDeCasa({ campo: c, canal: 1 }, EN_LA_CALLE))).toBe(false)
  })

  it('devuelve la manzana que midió el generador: ningún texel de afuera, y de adentro solo faltan los del filo', () => {
    const c = enSuSitio(1)
    crudo.distancias.forEach((d, k) => {
      if (d <= 0) expect(guardia.hayManzana(c, 1, k), `texel ${k}, a ${d} m`).toBe(false)
      if (d > 0.2) expect(guardia.hayManzana(c, 1, k), `texel ${k}, a ${d} m`).toBe(true)
    })
  })

  it('no cambia la época que no se corrió ni la imagen original, y un índice anterior al dato se lee como estaba', () => {
    const original = Uint8Array.from(campo.datos)
    expect(enSuSitio(0).datos).toEqual(original)
    enSuSitio(1)
    expect(campo.datos).toEqual(original)
    const { borde_adentro_m: _, ...anterior } = meta
    expect(guardia.campoSinCorrer(campo, anterior, 1).datos).toEqual(original)
  })

  it('un índice con una medida por época que no cuadra revienta en vez de apagar la guardia', () => {
    for (const malo of [[1.5], [0, -1, 1.5], [0, 'x', 1.5], 1.5]) {
      expect(() => guardia.campoSinCorrer(campo, { ...meta, borde_adentro_m: malo }, 1)).toThrow(/borde_adentro_m/)
    }
  })
})
