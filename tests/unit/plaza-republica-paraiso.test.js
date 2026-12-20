import { describe, test, expect } from 'vitest'
import { plazasParaiso, plazaRepublicaParaiso, MARCO_REPUBLICA, CUADRO_M } from '../../src/hitos/datos/plaza-republica.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { plazasHistoricas } from '../../src/hitos/datos/plazas-historicas.js'
import { plazasCentro } from '../../src/hitos/datos/plazas-centro.js'
import { ocio1889 } from '../../src/hitos/datos/ocio-1889.js'
import { calvarioPaseo } from '../../src/hitos/datos/calvario-paseo.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasEstatuas } from '../../src/hitos/datos/plazas-estatuas.js'
import { marcasDelMapa, vidaEnLaEscena, PLAZO_ESCENA_MS } from './escena-sin-navegador.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
const ID = 'plaza-republica-paraiso'

// Lo leído en los planos, en píxeles del mosaico (docs/plaza-republica-paraiso-georreferencia.json)
const JARDIN_1936_PX = [[6597.1, 10343.1], [6748.5, 10407.9], [6702.4, 10515.4], [6551.0, 10450.6]]
const CUADRO_1911_PX = [[6673, 10291], [6771, 10313], [6749, 10429], [6653, 10406]]
const MONUMENTO_1911_PX = [6712, 10357]
// la plaza vecina, que es otra (#395): su marca no puede caer dentro de este cuadro
const MARCA_19_DE_ABRIL_PX = [6870, 10280]

const [ux, uy] = MARCO_REPUBLICA.eje
const aPixeles = (a, b) => [MARCO_REPUBLICA.x + (a * ux - b * uy) / PLANO.metro, MARCO_REPUBLICA.y + (a * uy + b * ux) / PLANO.metro]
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
const reservadoEn = (punto, epoca) => zonasDeSupresion([plazaRepublicaParaiso])
  .some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))
const chocaEn = (punto, epoca) => hitosConPlanta()
  .some((h) => h.id === ID && h.nace <= epoca && !h.transitable && h.planta.some((pol) => puntoEnPoligono(punto, pol)))

describe('la Plaza La República de El Paraíso está en el mapa como suelo propio (#396)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(plazasParaiso.map((h) => h.id)).toEqual([ID])
    expect(HITOS.filter((h) => h.id === ID)).toEqual([plazaRepublicaParaiso])
    expect(validarHitos(plazasParaiso, PLANO)).toEqual([])
  })

  // la semilla de cada hito es su lugar en HITOS (`semilla: i + 1` en src/hitos/construir.js) y el shader la usa
  // para escalonar cuándo sube cada uno en la ola de la entrada (`azar(aHito.y) * 60.0`): meter el hito en medio
  // correría la semilla de todos los de abajo y los haría subir en otro momento
  test('va detrás de todos los que ya estaban, para no correr la semilla de los demás', () => {
    // detrás de ella solo van las plazas de #386–#388, #389–#391 y #392–#394, las huellas de 1889 de #365 y #366, el paseo de El Calvario (#436), la plaza de San Jacinto (#245) y los trazados de #265 y #266, que entraron después y no la corren
    expect(HITOS.slice(HITOS.findIndex((h) => h.id === ID) + 1, HITOS.findIndex((h) => h.id === 'tranvias-1889') + 1).map((h) => h.id)).toEqual([...plazasHistoricas, ...plazasCentro, ...plazasEstatuas, ...ocio1889, ...calvarioPaseo].map((h) => h.id).concat('plaza-venezolano', 'los-caobos', 'plazas-india', 'patio-la-guaira', 'patio-central', 'patio-palo-grande', 'tranvias-1911', 'tranvias-1889'))
  })

  // `hitosConPlanta()` es una lista aparte de HITOS (src/hitos/plantas.js), y es la que usan los pasos de retiro
  // (tools/hitos-manzanas.mjs y tools/geo/solar_hitos.py). Si la plaza falta ahí, al regenerar los datos nadie
  // recorta la franja de manzana que su recinto pisa y la cuadra se queda encima de la plaza.
  test('está también en hitosConPlanta, que es lo que ven los pasos de retiro', () => {
    expect(hitosConPlanta().filter((h) => h.id === ID)).toHaveLength(1)
  })

  test('no existe en 1772, 1843 ni 1889; desde 1911 está y no cambia hasta 1946', () => {
    expect([plazaRepublicaParaiso.nace, plazaRepublicaParaiso.muere]).toEqual([4, 0])
    for (const epoca of [1, 2, 3]) {
      expect(verticesEn(ID, epoca), `época ${epoca}`).toEqual([])
      expect(reservadoEn(aPixeles(0, 0), epoca), `época ${epoca}`).toBe(false)
    }
    const n = verticesEn(ID, 4).length
    expect(n).toBeGreaterThan(0)
    for (const epoca of [5, 6]) expect(verticesEn(ID, epoca).length, `época ${epoca}`).toBe(n)
  })

  test('es solo suelo: una terraza ajardinada a ras que se camina, sin ninguna otra parte', () => {
    expect(plazaRepublicaParaiso.partes).toHaveLength(1)
    const [terraza] = plazaRepublicaParaiso.partes
    expect(terraza).toMatchObject({ tipo: 'terraza', piso: 'jardin', nace: 4, ancho: CUADRO_M.ancho, fondo: CUADRO_M.fondo })
    expect(plazaRepublicaParaiso.terraza).toBeUndefined() // no toma una de las cinco terrazas del relieve
    expect(plazaRepublicaParaiso.transitable).toBe(true)
    expect(chocaEn(aPixeles(0, 0), 5)).toBe(false)
    expect(plazaRepublicaParaiso.sinArboles).toBeUndefined() // el plano dibuja árboles dentro del jardín
    const cima = Math.max(...verticesEn(ID, 4))
    expect(cima).toBeLessThan(1) // una losa a ras, no un edificio: la estatua no se levanta
  })
})

describe('el cuadro es el del jardín del plano de 1936', () => {
  test('las cuatro esquinas del verde de 1936 caen a menos de 1 m de las del modelo', () => {
    const [la, lb] = [CUADRO_M.ancho / 2, CUADRO_M.fondo / 2]
    const modelo = [aPixeles(-la, -lb), aPixeles(la, -lb), aPixeles(la, lb), aPixeles(-la, lb)]
    JARDIN_1936_PX.forEach((leida, i) => expect(metros(modelo[i], leida), `esquina ${i}`).toBeLessThan(1))
    expect(CUADRO_M.ancho * CUADRO_M.fondo).toBeCloseTo(4815, -1)
  })

  // consistencia con la lectura propia de los planos, no con una mensura externa
  test('el cuadro de 1911 queda corrido al noreste más que el error de su calce: por eso el mapa usa el de 1936', () => {
    const centro1911 = CUADRO_1911_PX.reduce((s, [x, y]) => [s[0] + x / 4, s[1] + y / 4], [0, 0])
    const corrimiento = metros(centro1911, [MARCO_REPUBLICA.x, MARCO_REPUBLICA.y])
    expect(corrimiento).toBeGreaterThan(19.84) // el máximo del calce de 1911 (p90 12,04 m, máx. 19,84 m)
    expect(corrimiento).toBeLessThan(60)
    expect(plazaRepublicaParaiso.verificar.join(' ')).toMatch(/46,5 m al noreste/)
  })

  test('el monumento de 1911 cae en el redondel central del cuadro de 1911, no en el del modelo', () => {
    const centro1911 = CUADRO_1911_PX.reduce((s, [x, y]) => [s[0] + x / 4, s[1] + y / 4], [0, 0])
    expect(metros(centro1911, MONUMENTO_1911_PX)).toBeLessThan(2)
  })

  test('reserva el cuadro y nada más: la marca de la plaza vecina (#395) queda fuera', () => {
    expect(reservadoEn(aPixeles(0, 0), 4)).toBe(true)
    // las esquinas leídas caen sobre el borde mismo del cuadro (a menos de 1 m): se prueban 1 m hacia adentro,
    // porque un punto justo en la arista no está «dentro» del polígono
    const centro = [MARCO_REPUBLICA.x, MARCO_REPUBLICA.y]
    const haciaAdentro = ([x, y], m) => {
      const [dx, dy] = [centro[0] - x, centro[1] - y]
      const n = Math.hypot(dx, dy) * PLANO.metro
      return [x + (dx * m) / n, y + (dy * m) / n]
    }
    for (const leida of JARDIN_1936_PX) expect(reservadoEn(haciaAdentro(leida, 2), 5), `esquina ${leida}`).toBe(true)
    for (const afuera of [aPixeles(CUADRO_M.ancho / 2 + 3, 0), aPixeles(-CUADRO_M.ancho / 2 - 3, 0), aPixeles(0, CUADRO_M.fondo / 2 + 3), aPixeles(0, -CUADRO_M.fondo / 2 - 3)]) {
      expect(reservadoEn(afuera, 5)).toBe(false)
    }
    expect(reservadoEn(MARCA_19_DE_ABRIL_PX, 5)).toBe(false)
    expect(metros(MARCA_19_DE_ABRIL_PX, [MARCO_REPUBLICA.x, MARCO_REPUBLICA.y])).toBeGreaterThan(100)
  })

  test('declara qué no se dibuja y por qué, con sus fuentes', () => {
    expect(plazaRepublicaParaiso.fuente).toMatch(/G1 ” La República/)
    expect(plazaRepublicaParaiso.fuente).toMatch(/Plaza la República/)
    expect(plazaRepublicaParaiso.fuente).toMatch(/albaciudad\.org/)
    expect(plazaRepublicaParaiso.fuente).toMatch(/iamvenezuela\.org\/2023\/07\/paez-paez-paez/)
    const pendientes = plazaRepublicaParaiso.verificar.join(' ')
    expect(pendientes).toMatch(/dibujo genérico de las plazas/)
    expect(pendientes).toMatch(/estatua ecuestre de Páez no se dibuja/)
    expect(pendientes).toMatch(/acera perimetral/)
    expect(pendientes).toMatch(/años cincuenta/)
  })
})

describe('la marca y la ficha de la plaza', () => {
  const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
  const marca = marcas.find((m) => m.id === ID)
  const ficha = FICHAS[ID]
  const texto = (epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto

  test('la marca sale del hito, nace en 1911 y vive hasta 1946', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(marca.hito).toBe(ID)
    expect([marca.px, marca.py]).toEqual([MARCO_REPUBLICA.x, MARCO_REPUBLICA.y])
    expect([marca.nace, marca.naceHito]).toEqual([4, 4])
    for (const epoca of [1, 2, 3]) expect(vivaEn(marca, epoca), `época ${epoca}`).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(marca, epoca), `época ${epoca}`).toBe(true)
    expect(nombreEn(marca, 4).nombre).toBe('Plaza La República')
    expect(nombreEn(marca, 6).nombre).toBe('Plaza La República')
  })

  test('la ficha tiene un párrafo por época desde 1911 y cuenta la estatua que no se levanta', () => {
    expect(ficha.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
    expect(texto(4)).toMatch(/1903/)
    expect(texto(4)).toMatch(/Andrés Pérez Mujica/)
    expect(texto(4)).toMatch(/23 de mayo de 1905/)
    expect(texto(4)).toMatch(/no se levanta/)
    expect(texto(5)).toMatch(/Plaza la República/)
    expect(texto(6)).toMatch(/1946/)
    expect(ficha.hoy).toMatch(/Plaza Páez/)
    expect(ficha.dudas).toMatch(/ninguna fuente publica su altura/)
  })

  test('es otra plaza que la 19 de Abril, y las dos lo dicen', () => {
    const vecina = marcas.find((m) => m.id === 'plaza-19-de-abril')
    expect(vecina).toBeDefined()
    expect(ficha.dudas + ' ' + texto(6)).toMatch(/Madariaga/)
  })

  // el panel arma el texto con textContent (src/ficha-panel.js): unos asteriscos saldrían en crudo, y la jerga
  // del repo no significa nada para quien abre la ficha en el mapa
  test('ni Markdown ni jerga del repo en lo que ve el visitante', () => {
    const visible = [...ficha.textos.map(([, t]) => t), ficha.hoy, ficha.dudas, marca.nota ?? '', marca.dudas ?? ''].join(' ')
    expect(visible).not.toMatch(/\*\*|\[[^\]]*\]\(/)
    expect(visible).not.toMatch(/\b(issue|pull request|PR|commit|dossier|repo)\b/i)
    expect(visible).not.toMatch(/#\d/)
  })
})

// Lo que comprobaban las dos primeras pruebas de tests/e2e/plaza-republica-paraiso.spec.js leyendo window.lab, sin
// navegador (#672, fase 3; docs/inventario-e2e-672.md § Migraciones)
describe('la marca y el suelo, como los ve el visor', () => {
  test('window.lab.marcasDelMapa tiene una sola marca, que sale del hito, nace en 1911 y no muere', () => {
    expect(marcasDelMapa(ID)).toEqual([[ID, ID, 4, 0]])
  })

  test('el suelo de la plaza llega a la malla de hitos de la escena, con vértices propios que nacen todos en 1911', () => {
    // Act
    const medido = vidaEnLaEscena(ID)

    // Assert
    expect(medido).not.toBeNull()
    expect(medido.vertices).toBeGreaterThan(0)
    expect(medido.nace).toEqual([4]) // 4 = 1911: ni antes, ni en dos tandas
  }, PLAZO_ESCENA_MS)
})
