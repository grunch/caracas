import { readFileSync } from 'node:fs'
import { describe, test, expect } from 'vitest'
import { mercadoSanPablo, MARCO, BLOQUE, CRUJIAS, ALTO_LATERAL, ALTO_CENTRAL, CENTRO_LEIDO_PX, CORRIMIENTO_M } from '../../src/hitos/datos/mercado-san-pablo.js'
import { teatroMunicipal } from '../../src/hitos/datos/teatro-municipal.js'
import { hotelMajestic } from '../../src/hitos/datos/majestic.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono, suprimirTechos } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
// Lo leído en el plano de Mestre de 1889 calzado sobre el mosaico de 1936 (docs/mercado-san-pablo-georreferencia.json):
// las esquinas del relleno rosado del bloque 26, en píxeles del mosaico.
const ESQUINAS_PX = { noroeste: [8026.8, 7620.3], noreste: [8107.9, 7633.9], sureste: [8084.7, 7771.8], suroeste: [8003.6, 7758.1] }
// La manzana del modelo bajo el bloque (V1772-36534-0-0, polígono del informe de retiro de 1889): el hito, ya
// corrido 8 m al norte, queda entero dentro de ella (docs/mercado-san-pablo-georreferencia.json).
const MANZANA_PX = [[8116.2, 7762.8], [7891.6, 7730.3], [7913.9, 7575.3], [8138.6, 7607.7]]
// Los dos planos de Razetti cuyas leyendas fechan el fin del mercado (1897 aún mercado, 1906 ya colegio).
const CARPETAS_RAZETTI = ['1897-guiaccs-razetti-ciudad-y-parroquias', '1906-guiaccs-razetti-plano-de-caracas']
const CATALOGO = JSON.parse(readFileSync(new URL('../../fuentes/catalogo.json', import.meta.url), 'utf8'))

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const vivos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vivos.push(datos.posiciones[i * 3 + 1])
  }
  return vivos
}
const reservadoEn = (punto, epoca) => zonasDeSupresion([mercadoSanPablo]).some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

describe('el Mercado de San Pablo está en el mapa solo en 1889 (#364)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'mercado-san-pablo')).toEqual([mercadoSanPablo])
    expect(validarHitos([mercadoSanPablo], PLANO)).toEqual([])
  })

  test('nace en 1889 y muere en 1911: no hay geometría en ninguna otra época', () => {
    expect([mercadoSanPablo.nace, mercadoSanPablo.muere]).toEqual([3, 4])
    const n = verticesEn('mercado-san-pablo', 3).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [1, 2, 4, 5, 6]) expect(verticesEn('mercado-san-pablo', epoca), `época ${epoca}`).toEqual([])
  })

  test('la reserva (casas y árboles de la manzana del mapa) actúa solo en 1889', () => {
    const centro = [MARCO.x, MARCO.y]
    expect(reservadoEn(centro, 3)).toBe(true)
    for (const epoca of [1, 2, 4, 5, 6]) expect(reservadoEn(centro, epoca), `época ${epoca}`).toBe(false)
  })
})

describe('la planta es el bloque 26 del plano de Mestre de 1889', () => {
  test('las cuatro esquinas del bloque caen a menos de 1,5 m de las leídas, más el corrimiento declarado de 8 m al norte', () => {
    const [la, lb] = [BLOQUE.largo / 2, BLOQUE.ancho / 2]
    const modelo = { noroeste: aPixeles(la, -lb), noreste: aPixeles(la, lb), sureste: aPixeles(-la, lb), suroeste: aPixeles(-la, -lb) }
    const corrida = ([x, y]) => [x + (CORRIMIENTO_M * ux) / PLANO.metro, y + (CORRIMIENTO_M * uy) / PLANO.metro]
    for (const [nombre, leida] of Object.entries(ESQUINAS_PX)) expect(metros(modelo[nombre], corrida(leida)), nombre).toBeLessThan(1.5)
    expect(metros([MARCO.x, MARCO.y], CENTRO_LEIDO_PX)).toBeCloseTo(CORRIMIENTO_M, 1)
  })

  test('corrido, el bloque queda entero dentro de la manzana del modelo (no pisa la calle)', () => {
    const [la, lb] = [BLOQUE.largo / 2, BLOQUE.ancho / 2]
    for (const [a, b] of [[la, -lb], [la, lb], [-la, lb], [-la, -lb], [0, 0]]) {
      expect(puntoEnPoligono(aPixeles(a, b), MANZANA_PX), `esquina (${a}, ${b})`).toBe(true)
    }
    // donde lo pone el plano, sin corrimiento, la esquina sureste caía fuera (en la calle del modelo)
    expect(puntoEnPoligono(ESQUINAS_PX.sureste, MANZANA_PX)).toBe(false)
  })

  test('las tres crujías cubren el bloque entero, sin pisarse, con la central más alta (la linterna de la foto de 1893)', () => {
    const anchoTotal = CRUJIAS.reduce((s, c) => s + c.ancho, 0)
    expect(anchoTotal).toBeCloseTo(BLOQUE.ancho, 5)
    expect(mercadoSanPablo.planta).toHaveLength(CRUJIAS.length)
    expect(ALTO_CENTRAL).toBeGreaterThan(ALTO_LATERAL)
    const partes = mercadoSanPablo.partes
    expect(partes.filter((p) => p.tipo === 'cuerpo')).toHaveLength(3)
    for (const p of partes) expect(p.largo).toBe(BLOQUE.largo)
    expect(Math.max(...partes.map((p) => p.alto))).toBe(ALTO_CENTRAL)
    // la linterna: solo la crujía central lleva la hilera de vanos
    expect(partes.filter((p) => p.ventanas)).toHaveLength(1)
    expect(partes.find((p) => p.ventanas).alto).toBe(ALTO_CENTRAL)
  })

  test('tampoco toca la reserva del Hotel Majestic (#103), el otro vecino del este', () => {
    const esquinas = [[35, -20.5], [35, 20.5], [-35, 20.5], [-35, -20.5]].map(([a, b]) => aPixeles(a, b))
    for (const punto of esquinas) for (const pol of hotelMajestic.suprime ?? []) expect(puntoEnPoligono(punto, pol)).toBe(false)
    expect(metros([MARCO.x, MARCO.y], [hotelMajestic.x, hotelMajestic.y])).toBeGreaterThan(150)
  })

  test('no toca la reserva del Teatro Municipal, su vecino del este', () => {
    const recintoTeatro = teatroMunicipal.suprime
    const esquinas = [[35, -20.5], [35, 20.5], [-35, 20.5], [-35, -20.5]].map(([a, b]) => aPixeles(a, b))
    for (const punto of esquinas) for (const pol of recintoTeatro) expect(puntoEnPoligono(punto, pol)).toBe(false)
    // y el teatro queda a más de 100 m del bloque del mercado
    expect(metros([MARCO.x, MARCO.y], [teatroMunicipal.x, teatroMunicipal.y])).toBeGreaterThan(100)
  })
})

describe('marca y ficha', () => {
  test('la marca sale del hito, vive de 1889 a 1911 y declara su fuente', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    const marca = marcas.find((m) => m.id === 'mercado-san-pablo')
    expect(marca.hito).toBe('mercado-san-pablo')
    expect([marca.nace, marca.muere]).toEqual([3, 4])
    const fila = MARCAS.find((m) => m.id === 'mercado-san-pablo')
    expect(fila.fuente).toContain('Mercado San Pablo')
    expect(fila.dudas).toMatch(/sin (fuente|verificar)/)
  })

  test('el fin del mercado se cita por las leyendas de 1897 y 1906, que están en el catálogo y no dibujan manzanas', () => {
    const fila = MARCAS.find((m) => m.id === 'mercado-san-pablo')
    for (const texto of [fila.fuente, mercadoSanPablo.fuente]) {
      expect(texto).toContain('1897')
      expect(texto).toContain('1906')
      expect(texto).toContain('Colegio Municipal')
    }
    for (const carpeta of CARPETAS_RAZETTI) {
      expect(mercadoSanPablo.fuente, carpeta).toContain(`fuentes/mapas/${carpeta}`)
      const ficha = CATALOGO.find((m) => m.carpeta === carpeta)
      expect(ficha, `${carpeta} en fuentes/catalogo.json`).toBeDefined()
      // por eso de ellos se lee el rótulo y no la huella
      expect(ficha.muestra_interior_manzanas, carpeta).toBe('no')
    }
    expect(mercadoSanPablo.verificar.join(' ')).toMatch(/no dibujan el interior de las manzanas/)
  })

  test('la ficha de 1889 cita el plano y la foto de 1893, y declara las alturas estimadas', () => {
    const ficha = FICHAS['mercado-san-pablo']
    const texto = ficha.textos.find(([desde]) => desde === 3)[1]
    expect(texto).toContain('Mestre')
    expect(texto).toContain('26')
    expect(texto).toContain('El Cojo Ilustrado')
    expect(texto).toContain('Molino Rojo')
    expect(texto).toMatch(/estimad/)
    expect(ficha.dudas).toMatch(/construcción/)
    expect(ficha.hoy).toMatch(/plaza Miranda/)
  })

  test('el hito está en hitosConPlanta para la regla R13', () => {
    expect(hitosConPlanta().filter((h) => h.id === 'mercado-san-pablo')).toHaveLength(1)
  })
})

describe('la nota del cartel no rompe los locators por texto de los E2E (#364)', () => {
  // El cartel de una marca es <b>nombre</b><i>nota</i> dentro de un .tag (src/marcas-capa.js): si la nota
  // repitiera el nombre de otra marca que un E2E busca por texto, el locator dejaría de ser único.
  const NOMBRES_BUSCADOS_EN_E2E = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar',
    'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
    'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo', 'Candelaria']

  test('la nota del mercado no nombra a ninguna otra marca que los E2E localicen por texto', () => {
    const { nota, nombre } = MARCAS.find((m) => m.id === 'mercado-san-pablo')
    for (const buscado of NOMBRES_BUSCADOS_EN_E2E) {
      if (nombre.includes(buscado)) continue
      expect(`${nombre} ${nota}`, `la nota nombra «${buscado}»`).not.toContain(buscado)
    }
  })
})

describe('la reserva no deja hueco después de 1889 (#364)', () => {
  // La vida de un techo es UN solo tramo [nace, muere), así que quitarle las épocas de un hito efímero lo
  // deja con el tramo de antes y no vuelve nunca (vidaSinHito). Sin cuidado, las seis casas heredadas que
  // el bloque pisa desaparecían también en 1911 y 1936, donde main sí las dibuja. La bandera
  // `conservaLoQueLoSobrevive` hace que el hito no esconda lo que seguiría vivo después de él.
  const ETAPAS = 8
  const vivo = (vida, e) => { const nace = vida % ETAPAS; const muere = Math.floor(vida / ETAPAS); return nace <= e && (!muere || muere > e) }
  const zona = () => zonasDeSupresion([mercadoSanPablo])[0]

  test('el hito pide conservar lo que lo sobrevive, y la zona lo lleva', () => {
    expect(mercadoSanPablo.conservaLoQueLoSobrevive).toBe(true)
    expect(zona().conservaLoQueLoSobrevive).toBe(true)
    expect([zona().desde, zona().hasta]).toEqual([3, 4])
  })

  test('un techo heredado que sobrevive al mercado no se toca; uno que no, sí', () => {
    const { desde, hasta, poligono } = zona()
    // un rectángulo de prueba dentro del bloque, con dos vidas distintas
    const [cx, cy] = poligono.reduce(([sx, sy], [x, y]) => [sx + x / poligono.length, sy + y / poligono.length], [0, 0])
    const r = 4
    const vertices = Float32Array.from([cx - r, cy - r, cx + r, cy - r, cx + r, cy + r, cx - r, cy + r])
    const techos = Uint32Array.from([0, 4, 0, 0])
    const sobrevive = 1 + ETAPAS * 6 // nace en 1772, muere en 1946: pasa de largo el mercado
    const noSobrevive = 1 + ETAPAS * 4 // nace en 1772 y muere justo cuando el mercado muere
    const zonas = zonasDeSupresion([mercadoSanPablo])

    const a = suprimirTechos({ vertices, techos, vida: Uint32Array.from([sobrevive]) }, zonas)[0]
    expect(a, 'el que sobrevive queda intacto').toBe(sobrevive)
    for (const e of [1, 2, 4, 5]) expect(vivo(a, e), `época ${e}`).toBe(true)

    const b = suprimirTechos({ vertices, techos, vida: Uint32Array.from([noSobrevive]) }, zonas)[0]
    expect(b, 'el que no sobrevive sí se esconde').not.toBe(noSobrevive)
    expect(vivo(b, 3)).toBe(false)
  })
})
