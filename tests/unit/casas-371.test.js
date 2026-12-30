import { describe, test, expect } from 'vitest'
import { villaSantaInes, MARCO as M_INES, CUERPOS, PORCHE, ALTO_M as ALTO_INES } from '../../src/hitos/datos/villa-santa-ines.js'
import { anaucoArriba, MARCO as M_ANAUCO, CRUJIAS, PATIOS, ALTO_M as ALTO_ANAUCO } from '../../src/hitos/datos/anauco-arriba.js'
import { casas } from '../../src/hitos/datos/casas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_CASAS } from '../../src/casas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(casas, coords)

// Lo leído en los planos (docs/casas-georreferencia.json), en píxeles del mosaico de 1936.
const LECTURAS = {
  ines: {
    ovalo: [7003, 6700], // el óvalo del patio, dentro del cuerpo principal
    noroeste: [6970, 6675], // relleno del cuerpo principal, cerca de su esquina noroeste
    sureste: [7030, 6728], // relleno del cuerpo principal, cerca de su esquina sureste
    porche: [7006, 6658], // el blanco del porche semicircular
    plaza: [7000, 6620], // la «Plaza Sta. Inez», al norte
    calle: [7000, 6760], // la calle al sur
    razetti1911: [7024, 6694], // el centro del bloque rojo «STA. INES», calzado
    mestre1889: [6906, 6643], // el centro del cuadrado «Santa Inez», calzado
    wikidata: [7014.4, 6692.1], // Villa Santa Inés en Nominatim/OSM (10,50668 N, 66,92357 O), con tools/geo/geo1936.py
  },
  anauco: {
    alaOeste: [11108, 3255], // relleno del ala oeste
    alaEste: [11158, 3260], // relleno del ala este
    cuerpoSur: [11140, 3305], // relleno del cuerpo del sur, junto al lado sur
    patio: [11115, 3287], // el blanco del patio
    entreAlas: [11142, 3255], // el blanco entre el ala del medio y la del este
    anexo: [11071, 3258], // el edificio chico del otro lado del camino
    cruce: [11059.8, 3340.6], // el cruce de las avenidas Arístides Rojas y Fernando Peñalver (OSM), con geo1936.py
  },
  chaves: { llaguno: [8415.9, 6359.2], carmelitas: [8681.8, 6407.9], simbolo1911: [8520, 6335] },
  vinculo: { gradillas: [9043.0, 6951.0], wikidata: [9078.1, 6974.0] },
}

const vivoEn = (h, epoca) => h.nace <= epoca && !(h.muere && h.muere <= epoca)
const plantaEn = (id, epoca) => hitosConPlanta().filter((h) => h.id === id && vivoEn(h, epoca)).flatMap((h) => h.planta)
const dentro = (id, punto, epoca) => plantaEn(id, epoca).some((p) => puntoEnPoligono(punto, p))
const reservadoEn = (hito, punto, epoca) => zonasDeSupresion([hito])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const grados = (eje) => (Math.atan2(eje[1], eje[0]) * 180) / Math.PI

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}

describe('las dos casas con planta entran a HITOS (#371, #385)', () => {
  test('cada una está una sola vez y pasa la validación', () => {
    for (const h of casas) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(casas, PLANO)).toEqual([])
  })

  test('las marcas nuevas pasan la validación de marcas', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    for (const m of MARCAS_CASAS) expect(MARCAS.filter((x) => x.id === m.id), m.id).toEqual([m])
  })
})

describe('Villa Santa Inés de Caño Amarillo, de 1889 a 1946 (#371)', () => {
  test('el marco va girado con el edificio, unos 7,5° respecto del este del plano', () => {
    expect(Math.hypot(...M_INES.eje)).toBeCloseTo(1, 3)
    expect(grados(M_INES.eje)).toBeGreaterThan(6.5)
    expect(grados(M_INES.eje)).toBeLessThan(8.5)
  })

  test('la planta sigue el plano de 1936: el cuerpo principal lleno, el porche abierto, la plaza y la calle libres', () => {
    const { ovalo, noroeste, sureste, porche, plaza, calle } = LECTURAS.ines
    for (const epoca of [3, 4, 5, 6]) {
      for (const [nombre, p] of Object.entries({ ovalo, noroeste, sureste })) expect(dentro('villa-santa-ines', p, epoca), `${nombre}, ${epoca}`).toBe(true)
      expect(dentro('villa-santa-ines', porche, epoca), `porche, ${epoca}`).toBe(false)
      expect(reservadoEn(villaSantaInes, plaza, epoca), `plaza, ${epoca}`).toBe(false)
      expect(reservadoEn(villaSantaInes, calle, epoca), `calle, ${epoca}`).toBe(false)
    }
    // el porche queda entre los dos cuerpos del frente, sin tocarlos
    expect(PORCHE[0]).toBe(CUERPOS.frenteOeste[1])
    expect(PORCHE[1]).toBe(CUERPOS.frenteEste[0])
  })

  test('nace en 1889 y sigue en pie: nada en 1772 ni en 1843', () => {
    expect([villaSantaInes.nace, villaSantaInes.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) expect(alturasEn('villa-santa-ines', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [3, 4, 5, 6]) expect(Math.max(...alturasEn('villa-santa-ines', epoca)), `época ${epoca}`).toBeCloseTo(ALTO_INES, 0)
  })

  test('el bloque rojo de 1911 cae dentro del calce; el cuadrado de 1889 no, y la ficha lo dice', () => {
    const centro = [6999, 6702] // el centro del cuerpo principal (a −1,75, b 1,5)
    expect(metros(LECTURAS.ines.razetti1911, centro)).toBeLessThan(19.58) // máximo del calce de 1911
    const d1889 = metros(LECTURAS.ines.mestre1889, centro)
    expect(d1889).toBeGreaterThan(19.14) // máximo del calce de 1889
    expect(d1889).toBeGreaterThan(45)
    expect(d1889).toBeLessThan(60)
    expect(villaSantaInes.verificar.join(' ')).toMatch(/55 m/)
    expect(FICHAS['villa-santa-ines'].dudas).toMatch(/55 m/)
  })

  test('OpenStreetMap pone la villa de hoy dentro de su planta', () => {
    expect(dentro('villa-santa-ines', LECTURAS.ines.wikidata, 6)).toBe(true)
  })

  test('marca y ficha: Crespo, el ferrocarril en 1907 y Cartografía Nacional en 1943', () => {
    const marca = MARCAS.find((m) => m.id === 'villa-santa-ines')
    expect(marca.hito).toBe('villa-santa-ines')
    const [normal] = normalizarMarcas([marca], { hitos: HITOS, coords })
    expect(normal.nace).toBe(3)
    expect(nombreEn(normal, 6).nota).toMatch(/1943/)
    const ficha = FICHAS['villa-santa-ines']
    expect(ficha.textos.map(([e]) => e)).toEqual([3, 4, 5, 6])
    expect(ficha.textos[0][1]).toMatch(/1884/)
    expect(ficha.textos[1][1]).toMatch(/1907/)
    expect(ficha.textos[3][1]).toMatch(/Cartografía Nacional/)
    expect(ficha.hoy).toMatch(/Patrimonio Cultural/)
  })
})

describe('Casona Anauco Arriba de San Bernardino, de 1843 a 1946 (#385)', () => {
  test('el marco va girado con el edificio, unos 12° respecto del este del plano', () => {
    expect(Math.hypot(...M_ANAUCO.eje)).toBeCloseTo(1, 2)
    expect(grados(M_ANAUCO.eje)).toBeGreaterThan(11)
    expect(grados(M_ANAUCO.eje)).toBeLessThan(13)
  })

  test('la planta sigue el plano de 1936: alas y cuerpo del sur llenos, patio y huecos abiertos', () => {
    const { alaOeste, alaEste, cuerpoSur, patio, entreAlas, anexo } = LECTURAS.anauco
    for (const epoca of [2, 3, 4, 5, 6]) {
      for (const [nombre, p] of Object.entries({ alaOeste, alaEste, cuerpoSur })) expect(dentro('anauco-arriba', p, epoca), `${nombre}, ${epoca}`).toBe(true)
      for (const [nombre, p] of Object.entries({ patio, entreAlas })) expect(dentro('anauco-arriba', p, epoca), `${nombre}, ${epoca}`).toBe(false)
      expect(reservadoEn(anaucoArriba, anexo, epoca), `anexo, ${epoca}`).toBe(false)
    }
    expect(Object.keys(CRUJIAS).length).toBe(7)
    expect(Object.keys(PATIOS)).toEqual(['patio', 'entreAlasOeste', 'entreAlasEste'])
  })

  test('las crujías suman unos 860 m², del orden de los 746 m² de la Guía', () => {
    const area = Object.values(CRUJIAS).reduce((s, [a0, a1, b0, b1]) => s + (a1 - a0) * (b1 - b0), 0)
    expect(area).toBeGreaterThan(820)
    expect(area).toBeLessThan(900)
    expect(anaucoArriba.verificar.join(' ')).toMatch(/860 m²/)
  })

  test('cae en el ángulo noreste del cruce que da la Guía, a unos 45 m', () => {
    const { cruce } = LECTURAS.anauco
    expect(M_ANAUCO.x).toBeGreaterThan(cruce[0])
    expect(M_ANAUCO.y).toBeLessThan(cruce[1])
    const d = metros([M_ANAUCO.x, M_ANAUCO.y], cruce)
    expect(d).toBeGreaterThan(40)
    expect(d).toBeLessThan(50)
  })

  test('nace en 1843 (la casa ya está en 1792) y no en 1772; un piso con tejado', () => {
    expect([anaucoArriba.nace, anaucoArriba.muere]).toEqual([2, 0])
    expect(alturasEn('anauco-arriba', 1)).toEqual([])
    const altos = alturasEn('anauco-arriba', 2)
    expect(altos.length).toBeGreaterThan(0)
    expect(Math.max(...altos)).toBeGreaterThan(ALTO_ANAUCO)
    expect(Math.max(...altos)).toBeLessThan(ALTO_ANAUCO + 3.5) // el caballete del tejado, no un segundo piso
  })

  test('no es la Quinta de Anauco: hito distinto, a más de un kilómetro', () => {
    const quinta = HITOS.find((h) => h.id === 'quinta-anauco')
    expect(metros([quinta.x, quinta.y], [M_ANAUCO.x, M_ANAUCO.y])).toBeGreaterThan(1000)
    const ficha = FICHAS['anauco-arriba']
    expect(ficha.textos[0][1]).toMatch(/No es la Quinta de Anauco/)
    expect(ficha.textos[0][1]).toMatch(/1792/)
    expect(ficha.dudas).toMatch(/1632/)
  })
})

describe('Colegio Chaves: marca sin volumen (#378); Casa del Vínculo: marca con hito desde 1911 (#384, #1055)', () => {
  const marca = (id) => MARCAS.find((m) => m.id === id)

  test('el Colegio Chaves no tiene hito: ningún plano dibuja su huella', () => {
    expect(HITOS.some((h) => h.id === 'colegio-chaves')).toBe(false)
    expect(marca('colegio-chaves').hito).toBeUndefined()
    expect(marca('colegio-chaves').alto).toBeUndefined()
    expect(marca('colegio-chaves').dudas).toMatch(/Sin huella/)
  })

  test('el Colegio Chaves vive de 1843 a 1946 y cae al norte de la Oeste 1, entre Llaguno y Carmelitas', () => {
    const [normal] = normalizarMarcas([marca('colegio-chaves')], { hitos: HITOS, coords })
    expect(vivaEn(normal, 1)).toBe(false)
    for (const e of [2, 3, 4, 5, 6]) expect(vivaEn(normal, e), `época ${e}`).toBe(true)
    const { llaguno, carmelitas, simbolo1911 } = LECTURAS.chaves
    const p = [marca('colegio-chaves').x, marca('colegio-chaves').y]
    expect(p[0]).toBeGreaterThan(llaguno[0])
    expect(p[0]).toBeLessThan(carmelitas[0])
    // al norte de la recta entre las dos esquinas, o sea del lado norte de la calle
    const t = (p[0] - llaguno[0]) / (carmelitas[0] - llaguno[0])
    expect(p[1]).toBeLessThan(llaguno[1] + t * (carmelitas[1] - llaguno[1]) - 15)
    expect(metros(p, simbolo1911)).toBeLessThan(10)
    expect(marca('colegio-chaves').fuente).toContain('Colegio Chaves.—O. 1.—Carmelitas á Llaguno')
    expect(FICHAS['colegio-chaves'].textos.map(([e]) => e)).toEqual([2, 4, 5])
    expect(FICHAS['colegio-chaves'].hoy).toMatch(/1953/)
  })

  test('la Casa del Vínculo se nombra de 1843 a 1946, en el ángulo sureste de Las Gradillas, y tiene volumen desde 1911', () => {
    const [normal] = normalizarMarcas([marca('casa-vinculo')], { hitos: HITOS, coords })
    expect(MARCAS.filter((m) => m.id === 'casa-vinculo')).toHaveLength(1)
    expect(vivaEn(normal, 1)).toBe(false)
    for (const e of [2, 3, 4, 5, 6]) expect(vivaEn(normal, e), `época ${e}`).toBe(true)
    expect(HITOS.find((h) => h.id === 'casa-vinculo').nace).toBe(4)
    const { gradillas, wikidata } = LECTURAS.vinculo
    const p = [marca('casa-vinculo').x, marca('casa-vinculo').y]
    expect(p[0]).toBeGreaterThan(gradillas[0])
    expect(p[1]).toBeGreaterThan(gradillas[1])
    // el punto de Wikidata cae en el cruce; el de la marca, dentro del recinto del hito en todas sus épocas
    expect(metros(p, wikidata)).toBeLessThan(25)
    const { textos, dudas } = FICHAS['casa-vinculo']
    expect(textos.map(([e]) => e)).toEqual([2, 3, 4, 5, 6])
    expect(textos[0][1]).toMatch(/1788/)
    expect(dudas).toMatch(/estimados/)
  })

  test('Michelena (#382) y Bello (#383) no se marcan: no se sabe el ángulo de su esquina', () => {
    expect(MARCAS.some((m) => /michelena|bello/i.test(m.id) && !/liceo|hospital/i.test(m.id))).toBe(false)
  })
})

describe('los carteles no rompen los selectores de los E2E', () => {
  // la nota entra en los locators por texto de los E2E (ver tests/unit/hotel-klindt.test.js)
  const NOMBRES_BUSCADOS_EN_E2E = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar',
    'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
    'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo', 'Candelaria',
    'Teatro Ayacucho', 'Colegio La Salle']

  test('ni los nombres ni las notas nombran a otra marca que los E2E localicen por texto', () => {
    for (const m of MARCAS_CASAS) {
      const cartel = (m.nombres ?? []).map(([, n, nota]) => `${n} ${nota ?? ''}`).join(' ')
      for (const buscado of NOMBRES_BUSCADOS_EN_E2E) expect(cartel, `${m.id} nombra «${buscado}»`).not.toContain(buscado)
    }
  })
})
