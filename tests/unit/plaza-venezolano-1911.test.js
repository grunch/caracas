// #639, 1911: el plano de Razetti dibuja la cuadra de San Jacinto como el DCN de 1936 (el mercado 43 en L desde la
// misma esquina, la plaza de la «S» pegada a él, el pasaje al sur que dobla entre las casas). En 1911 van la plaza, el
// mercado y la partición de la cuadra de 1936, y no la manzana heredada de 1772.
import { describe, test, expect } from 'vitest'
import { plazaVenezolano, PLAZA_1936_PX, CUADRO_VENEZOLANO_PX } from '../../src/hitos/datos/plaza-venezolano.js'
import { RECINTO_MERCADO_1936, mercadoSanJacinto } from '../../src/hitos/datos/san-jacinto.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import REFERENCIA from '../../tools/geo/referencias/1936-cuadras.json' with { type: 'json' }

const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)
// las plantas de cada etapa; las piezas que chocan dentro de la plaza (la estatua, los mesones) quedan aparte
const plantasDe = (id, e) => hitosConPlanta().filter((h) => h.id === id && enPie(h, e) && !(id === 'plaza-venezolano' && !h.transitable)).flatMap((h) => h.planta)
const partes = (tipo) => plazaVenezolano.partes.filter((p) => p.tipo === tipo)

describe('la cuadra de San Jacinto en 1911 sigue al plano de Razetti, que la dibuja como el de 1936 (#639)', () => {
  test('en 1911 la plaza es la del plano y el cuadro de la manzana heredada queda solo hasta 1889', () => {
    expect(plantasDe('plaza-venezolano', 4)).toEqual([...PLAZA_1936_PX])
    expect(plantasDe('plaza-venezolano', 3)).toEqual([CUADRO_VENEZOLANO_PX])
    expect(partes('terraza').map((p) => [p.nace, p.muere])).toEqual([[1, 4]])
  })

  test('en 1911 el mercado es la L del plano, con el cuerpo sur, y no la reserva de la manzana heredada', () => {
    expect(plantasDe('mercado-san-jacinto', 4)).toEqual([...RECINTO_MERCADO_1936])
    expect(mercadoSanJacinto.plantaPorEpoca).toHaveLength(1)
    expect(mercadoSanJacinto.partes.every((p) => (p.nace ?? 4) === 4 && !p.muere)).toBe(true)
  })

  test('la estatua de pie va desde 1911 (Razetti la lista entre los monumentos); la huella a ras, solo en 1889', () => {
    expect(partes('estatuaDePie').map((p) => [p.nace, p.muere ?? 0])).toEqual([[4, 0]])
    expect(partes('prismas').map((p) => [p.nace, p.muere])).toEqual([[3, 4]])
    // los mesones y las jaulas siguen desde 1936: las fotos y las memorias son de los treinta y los cuarenta
    expect(partes('mesones').map((p) => p.nace)).toEqual([5])
  })

  test('la cuadra se parte en 1911 con las mismas unidades que en 1936, y en 1936 se vuelve a partir igual', () => {
    const [c1911, c1936] = ['san-jacinto-1911', 'san-jacinto'].map((id) => REFERENCIA.cuadras.find((c) => c.id === id))
    expect(c1911.epoca).toBe(4)
    expect(c1936.epoca).toBe(5)
    expect(c1911.zona).toEqual(c1936.zona)
    expect(c1911.unidades.map((u) => u.poligono)).toEqual(c1936.unidades.map((u) => u.poligono))
    expect(c1911.evidencia).toMatch(/Razetti/)
  })

  test('la ficha de 1911 cuenta la plaza del plano y la estatua de pie', () => {
    const [, texto] = FICHAS['plaza-venezolano'].textos.find(([e]) => e === 4)
    expect(texto).toMatch(/de pie/)
    expect(texto).toMatch(/Razetti/)
  })
})
