/**
 * src/vida.js: la vida de un techo y de un árbol, con el hueco de épocas que le dejan los hitos efímeros.
 *
 * Lo que se vigila acá es el ida y vuelta: empacar y desempacar, y que los tramos que salen del hueco sean
 * exactamente las épocas en pie. Un hueco mal leído no se nota: la casa aparece o desaparece una época de más
 * y nada falla, así que cada caso se escribe con su tabla de épocas y no solo con el número empacado.
 */
import { describe, test, expect } from 'vitest'
import {
  EPOCAS_DE_VIDA, ETAPAS_POR_VIDA, desempacarVida, empacarVida, enPieEn, enPieEntre, epocasEnPie,
  mascaraDeEpocas, tramosDeVida, vidaDeEpocas,
} from '../../src/vida.js'
import { SIN_LINEA_DE_TIEMPO, visibleEn } from '../../src/epocas.js'

const EPOCAS = [0, 1, 2, 3, 4, 5, 6]
const NUNCA = 7 + ETAPAS_POR_VIDA * 7
/** Las épocas en pie según los tramos: lo que de verdad ve el shader, un tramo por geometría. */
const porTramos = (vida) => {
  const { nace, muere, hueco } = desempacarVida(vida)
  return EPOCAS.map((e) => tramosDeVida(nace, muere, hueco).some((t) => visibleEn(t.nace, t.muere, e)))
}

describe('empacar y desempacar', () => {
  test('la vida sin hueco es la de siempre: nace + 8 · muere', () => {
    expect(empacarVida({ nace: 2, muere: 5 })).toBe(2 + 8 * 5)
    expect(desempacarVida(2 + 8 * 5)).toEqual({ nace: 2, muere: 5, hueco: 0 })
  })

  test('el hueco va en los bits de arriba y no se mete con nace ni con muere', () => {
    const vida = empacarVida({ nace: 1, muere: 0, hueco: mascaraDeEpocas(3, 5) })
    expect(desempacarVida(vida)).toEqual({ nace: 1, muere: 0, hueco: 0b11000 })
    expect(vida % ETAPAS_POR_VIDA).toBe(1)
  })

  test('NUNCA se desempaca sin hueco (nace y muere en la época 7, que no existe)', () => {
    expect(desempacarVida(NUNCA)).toEqual({ nace: 7, muere: 7, hueco: 0 })
  })

  test('mascaraDeEpocas no se sale de la línea de tiempo', () => {
    expect(mascaraDeEpocas(0, EPOCAS_DE_VIDA)).toBe(0b1111111)
    expect(mascaraDeEpocas(3, 3)).toBe(0)
    expect(mascaraDeEpocas(5, 99)).toBe(mascaraDeEpocas(5, EPOCAS_DE_VIDA))
    expect(mascaraDeEpocas(-2, 2)).toBe(0b11)
  })
})

describe('epocasEnPie y vidaDeEpocas', () => {
  test('van y vuelven: de la vida a sus épocas y de sus épocas a la misma vida', () => {
    for (const vida of [0, 3, 1 + 8 * 4, empacarVida({ nace: 1, muere: 0, hueco: 0b1100 })]) {
      const { muere } = desempacarVida(vida)
      expect(vidaDeEpocas(epocasEnPie(vida), muere === 0, NUNCA), `vida ${vida}`).toBe(vida)
    }
  })

  test('la que no está en pie en ninguna época es NUNCA', () => {
    expect(epocasEnPie(NUNCA)).toBe(0)
    expect(vidaDeEpocas(0, false, NUNCA)).toBe(NUNCA)
    // un bit más allá de la última época no existe: se descarta, no se cuelga buscándolo
    expect(vidaDeEpocas(1 << EPOCAS_DE_VIDA, false, NUNCA)).toBe(NUNCA)
    expect(vidaDeEpocas((1 << EPOCAS_DE_VIDA) | 0b100, true, NUNCA)).toBe(empacarVida({ nace: 2, muere: 3 }))
  })

  test('el tramo que llega a la última época conserva «no muere»; el que no, muere donde termina', () => {
    expect(desempacarVida(vidaDeEpocas(mascaraDeEpocas(2, EPOCAS_DE_VIDA), true, NUNCA))).toEqual({ nace: 2, muere: 0, hueco: 0 })
    expect(desempacarVida(vidaDeEpocas(mascaraDeEpocas(2, 5), true, NUNCA))).toEqual({ nace: 2, muere: 5, hueco: 0 })
    // una vida que ya moría («muere» 7: después de la última época) sigue muriendo, y eso no es lo mismo que
    // «no muere»: con la línea de tiempo apagada (época 99) se ve la ciudad final y esta no está en ella
    const muereAlFinal = vidaDeEpocas(mascaraDeEpocas(2, EPOCAS_DE_VIDA), false, NUNCA)
    expect(desempacarVida(muereAlFinal)).toEqual({ nace: 2, muere: 7, hueco: 0 })
    expect(EPOCAS.map((e) => enPieEn(muereAlFinal, e))).toEqual([false, false, true, true, true, true, true])
    expect(enPieEn(muereAlFinal, SIN_LINEA_DE_TIEMPO)).toBe(false)
  })

  test('el hueco solo guarda lo que falta entre la primera y la última época en pie', () => {
    // épocas 1, 4 y 5: afuera de [1, 5] no hay nada que tapar
    expect(desempacarVida(vidaDeEpocas(0b110010, true, NUNCA))).toEqual({ nace: 1, muere: 6, hueco: 0b001100 })
  })
})

describe('tramosDeVida', () => {
  test('sin hueco, un solo tramo con la vida tal cual (también la que no se ve nunca)', () => {
    expect(tramosDeVida(2, 5, 0)).toEqual([{ nace: 2, muere: 5 }])
    expect(tramosDeVida(0, 0, 0)).toEqual([{ nace: 0, muere: 0 }])
    expect(tramosDeVida(7, 7, 0)).toEqual([{ nace: 7, muere: 7 }])
  })

  test('el hueco del medio parte la vida en dos, y el último tramo sigue sin morir', () => {
    expect(tramosDeVida(1, 0, mascaraDeEpocas(3, 5))).toEqual([{ nace: 1, muere: 3 }, { nace: 5, muere: 0 }])
  })

  test('dos huecos dan tres tramos', () => {
    expect(tramosDeVida(0, 0, mascaraDeEpocas(1, 2) | mascaraDeEpocas(4, 5)))
      .toEqual([{ nace: 0, muere: 1 }, { nace: 2, muere: 4 }, { nace: 5, muere: 0 }])
  })

  test('el hueco que llega hasta el final no deja tramo abierto', () => {
    expect(tramosDeVida(1, 0, mascaraDeEpocas(3, EPOCAS_DE_VIDA))).toEqual([{ nace: 1, muere: 3 }])
  })

  test('el hueco fuera de la vida no la parte', () => {
    expect(tramosDeVida(4, 0, mascaraDeEpocas(0, 2))).toEqual([{ nace: 4, muere: 0 }])
    expect(tramosDeVida(0, 2, mascaraDeEpocas(4, 6))).toEqual([{ nace: 0, muere: 2 }])
  })

  test('los tramos dicen lo mismo que enPieEn, época por época', () => {
    const vidas = [
      0, 3, 1 + 8 * 4, NUNCA,
      empacarVida({ nace: 0, muere: 0, hueco: mascaraDeEpocas(1, 3) }),
      empacarVida({ nace: 1, muere: 6, hueco: mascaraDeEpocas(3, 4) }),
      empacarVida({ nace: 0, muere: 0, hueco: mascaraDeEpocas(1, 2) | mascaraDeEpocas(4, 5) }),
    ]
    for (const vida of vidas) expect(porTramos(vida), `vida ${vida}`).toEqual(EPOCAS.map((e) => enPieEn(vida, e)))
  })
})

describe('enPieEn', () => {
  test('respeta nace, muere y el hueco', () => {
    const vida = empacarVida({ nace: 1, muere: 0, hueco: mascaraDeEpocas(3, 5) })
    expect(EPOCAS.map((e) => enPieEn(vida, e))).toEqual([false, true, true, false, false, true, true])
  })

  test('sin línea de tiempo (época 99) se ve la ciudad final, sin mirar el hueco', () => {
    // el hueco tapa épocas del medio: ninguna lo tapa para siempre, así que en la ciudad final está en pie
    expect(enPieEn(empacarVida({ nace: 1, muere: 0, hueco: mascaraDeEpocas(3, 5) }), SIN_LINEA_DE_TIEMPO)).toBe(true)
    // y lo que murió sigue muerto
    expect(enPieEn(1 + 8 * 4, SIN_LINEA_DE_TIEMPO)).toBe(false)
    expect(enPieEn(NUNCA, SIN_LINEA_DE_TIEMPO)).toBe(false)
  })
})

describe('enPieEntre', () => {
  test('sin hueco, basta que los tramos se toquen', () => {
    expect(enPieEntre({ nace: 1, muere: 4 }, 3, 6)).toBe(true)
    expect(enPieEntre({ nace: 1, muere: 4 }, 4, 6)).toBe(false)
    expect(enPieEntre({ nace: 4, muere: 0 }, 0, 4)).toBe(false)
  })

  test('con hueco, solo si queda alguna época en pie dentro del tramo', () => {
    const casa = { nace: 0, muere: 0, hueco: mascaraDeEpocas(2, 5) }
    expect(enPieEntre(casa, 2, 5)).toBe(false)
    expect(enPieEntre(casa, 2, 6)).toBe(true)
    expect(enPieEntre(casa, 0, 2)).toBe(true)
  })

  test('más allá de la última época, la que no muere sigue en pie, con hueco y sin él', () => {
    // `extruirCasas` puede armar un tramo [7, Infinity) si una vecina muere en la época 7, que no existe. Ahí
    // la que no muere está en pie: ninguna época del hueco llega tan lejos, y es lo que dice enPieEn con la
    // línea de tiempo apagada. Antes la del hueco contestaba que no y la de al lado que sí.
    const abierta = { nace: 1, muere: 0 }
    const conHueco = { ...abierta, hueco: mascaraDeEpocas(3, 5) }
    for (const vida of [abierta, conHueco]) {
      expect(enPieEntre(vida, EPOCAS_DE_VIDA, Infinity), `vida ${JSON.stringify(vida)}`).toBe(true)
      expect(enPieEn(empacarVida(vida), SIN_LINEA_DE_TIEMPO)).toBe(true)
    }
    // y la que sí muere no vuelve por ahí
    expect(enPieEntre({ nace: 1, muere: 4, hueco: mascaraDeEpocas(2, 3) }, EPOCAS_DE_VIDA, Infinity)).toBe(false)
  })
})
