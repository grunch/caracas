import { describe, test, expect } from 'vitest'
import { crearLienzo, MAT } from '../../src/hitos/lienzo.js'
import { palacio, portico, remateConEscudo, frenteNeogotico } from '../../src/hitos/palacios.js'
import { PARTES } from '../../src/hitos/partes.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { seSolapan } from '../../src/hitos/suprimir.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { crearCoords } from '../../src/coords.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

// construir todos los hitos tarda 2–4 s y con el CI o la máquina cargados pasaba los 5 s por omisión: falló
// sin cambios de por medio en #623, #624 y #629
const LARGO_MS = 30_000

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const hito = (id) => HITOS.find((h) => h.id === id)
const esquina = (nombre) => esquinas.find((e) => e.nombre === nombre).px

function dibujar(fn) {
  const lienzo = crearLienzo()
  fn(lienzo.hito({ origen: { x: 0, z: 0 } }))
  const d = lienzo.datos()
  const caja = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }
  for (let i = 0; i < d.posiciones.length; i++) {
    caja.min[i % 3] = Math.min(caja.min[i % 3], d.posiciones[i])
    caja.max[i % 3] = Math.max(caja.max[i % 3], d.posiciones[i])
  }
  const materiales = new Set([...d.hitos].filter((_, i) => i % 4 === 2))
  return { ...d, caja, materiales, vertices: lienzo.vertices, sano: d.posiciones.every(Number.isFinite) && d.normales.every(Number.isFinite) }
}

describe('palacio', () => {
  const base = { ancho: 40, fondo: 50, crujia: 10, pisos: 2, altoPiso: 5 }

  test('cuatro crujías alrededor de un patio: ocupa su planta y deja el centro libre', () => {
    const d = dibujar((p) => palacio(p, base))
    expect(d.caja.max[0]).toBeGreaterThan(20)
    expect(d.caja.max[0]).toBeLessThan(21.6)
    expect(d.caja.max[2]).toBeLessThan(26.6)
    // en el patio (a más de un metro de las crujías) no hay nada
    for (let i = 0; i < d.vertices; i++) {
      const [x, z] = [Math.abs(d.posiciones[i * 3]), Math.abs(d.posiciones[i * 3 + 2])]
      expect(x > 9 || z > 14).toBe(true)
    }
    expect(d.sano).toBe(true)
  })

  test.each([['azotea', 10.8], ['teja', 12.6], ['mansarda', 13.4]])('cubierta de %s: llega a su altura', (cubierta, alto) => {
    const d = dibujar((p) => palacio(p, { ...base, cubierta }))
    expect(d.caja.max[1]).toBeCloseTo(alto, 1)
  })

  test('la mansarda es de pizarra con el dibujo de tejas; la azotea no lleva tejas', () => {
    expect(dibujar((p) => palacio(p, { ...base, cubierta: 'mansarda' })).materiales.has(MAT.TEJA)).toBe(true)
    expect(dibujar((p) => palacio(p, base)).materiales.has(MAT.TEJA)).toBe(false)
  })

  test('con pabellones las esquinas suben medio piso; con balcones lleva barandas', () => {
    const liso = dibujar((p) => palacio(p, base))
    const pab = dibujar((p) => palacio(p, { ...base, pabellones: true }))
    expect(pab.caja.max[1]).toBeCloseTo(liso.caja.max[1] + 2.5, 1)
    expect(liso.materiales.has(MAT.VERJA)).toBe(false)
    expect(dibujar((p) => palacio(p, { ...base, balcones: true })).materiales.has(MAT.VERJA)).toBe(true)
  })

  test('una cubierta desconocida es un error', () => {
    expect(() => dibujar((p) => palacio(p, { ...base, cubierta: 'paja' }))).toThrow(/cubierta/)
  })
})

describe('pórtico, remate y frente neogótico', () => {
  test('pórtico: columnas al frente y frontón encima', () => {
    const con = dibujar((p) => portico(p, { ancho: 20, alto: 12, columnas: 6 }))
    const sin = dibujar((p) => portico(p, { ancho: 20, alto: 12, columnas: 6, conFronton: false }))
    expect(con.caja.max[1]).toBeCloseTo(12 + 20.6 * 0.2 * (20 / 20.6), 0)
    expect(sin.caja.max[1]).toBeCloseTo(12, 1)
    expect(con.caja.max[2]).toBeGreaterThan(3.5)
  })

  test('remate con escudo: el asta sube sobre el ático', () => {
    const d = dibujar((p) => remateConEscudo(p.en(0, 11, 0), {}))
    expect(d.caja.min[1]).toBeCloseTo(11)
    expect(d.caja.max[1]).toBeCloseTo(11 + 2.6 + 6, 1)
  })

  test('frente neogótico: pináculos, crestería y un gablete central con aguja que dobla el alto del muro', () => {
    const d = dibujar((p) => frenteNeogotico(p, { largo: 60, alto: 9 }))
    expect(d.caja.max[1]).toBeCloseTo(9 + 6.2 + 5, 1)
    expect(d.materiales.has(MAT.VERJA)).toBe(true)
    expect(d.caja.max[0] - d.caja.min[0]).toBeGreaterThan(60)
    expect(d.caja.max[0] - d.caja.min[0]).toBeLessThan(61.5)
    expect(d.sano).toBe(true)
  })

  test('las partes están registradas y dibujan', () => {
    const casos = {
      palacio: { a: 5, b: 5, ancho: 30, fondo: 30 },
      portico: { a: 0, b: 15, mira: [0, 1], ancho: 12, alto: 9 },
      remateConEscudo: { a: 15, b: 0, h: 10, mira: [1, 0] },
      frenteNeogotico: { a: 0, b: 6, mira: [0, -1], largo: 40 },
    }
    for (const [tipo, medidas] of Object.entries(casos)) expect(dibujar((p) => PARTES[tipo](p, medidas)).vertices, tipo).toBeGreaterThan(20)
    // el frente neogótico que mira al norte (−b) pone el gablete de ese lado
    const d = dibujar((p) => PARTES.frenteNeogotico(p, casos.frenteNeogotico))
    expect(d.caja.min[2]).toBeLessThan(-0.5)
    expect(d.caja.max[2]).toBeCloseTo(12, 0)
  })
})

describe('los edificios civiles', () => {
  test('las definiciones pasan la validación y ninguna planta pisa la de otro hito', () => {
    expect(validarHitos(HITOS, PLANO)).toEqual([])
    const plantas = HITOS.flatMap((h) => h.planta.map((poligono) => ({ id: h.id, poligono, nace: h.nace, muere: h.muere || Infinity })))
    for (const a of plantas) {
      for (const b of plantas) if (a.id < b.id && a.nace < b.muere && b.nace < a.muere) expect(seSolapan(a.poligono, b.poligono), `${a.id} × ${b.id}`).toBe(false)
    }
  })

  test.each([
    ['casa-amarilla', 'Principal', 1, 60], ['capitolio', 'La Bolsa', 1, 110], ['capitolio', 'Las Monjas', 1, 110],
    ['universidad', 'San Francisco', 3, 90], ['miraflores', 'Miraflores', 4, 80],
  ])('%s: cerca de la esquina de %s y desde su época', (id, nombreEsquina, nace, metros) => {
    const h = hito(id)
    const [ex, ey] = esquina(nombreEsquina)
    expect(Math.hypot(h.x - ex, h.y - ey) * METRO).toBeLessThan(metros)
    expect(h.nace).toBe(nace)
    expect(h.verificar.length).toBeGreaterThan(1)
  })

  test('la Casa Amarilla queda al oeste de la plaza y su remate con escudo mira hacia ella', () => {
    const [casa, plaza] = [hito('casa-amarilla'), hito('plaza-bolivar')]
    expect(casa.x).toBeLessThan(plaza.x)
    expect(casa.partes.every(p => p.tipo === 'casaAmarilla')).toBe(true) // orientación verificada con vértices en hitos-casa-amarilla.test.js
  })

  test('el Capitolio lleva la cúpula en el ala norte y la Universidad mira hacia él', () => {
    // la cúpula al norte (−b) se verifica con los vértices del modelo en hitos-capitolio.test.js
    expect(hito('capitolio').partes.filter((p) => p.componente === 'cupula').length).toBeGreaterThan(0)
    expect(hito('universidad').partes.find((p) => p.tipo === 'frenteNeogotico').mira).toEqual([0, -1])
    expect(hito('universidad').y).toBeGreaterThan(hito('capitolio').y)
  })

  test('todo junto sigue siendo una malla liviana', { timeout: LARGO_MS }, () => {
    const d = construirHitos(HITOS, coords)
    // T41c añade cinco etapas de Casa Amarilla (<220 mil, con envolvente compartida); T41d, el Capitolio desde
    // 1772 (~73 mil, con el cuerpo neoclásico compartido de 1889 a 1936); T41g, San Francisco en tres tramos
    // (~12,7 mil, sin interior). Siempre en el mismo draw call.
    // Cementerio Sur añade terreno/caminos siguiendo el relieve; total medido en todas las épocas: 1.080.573.
    // El Puente de Hierro (#272) añade 8.210 triángulos: 611.786 antes de 1946 y 1.091.159 en total.
    // Constitución y Sucre metálico (#272) añaden 8.760: 620.546 antes de 1946 y 1.099.919 en total.
    // Santa Rosalía, San Juan y San José (#259) añaden 4.747: 625.293 antes de 1946 y 1.104.666 en total (tope 625→630 mil).
    // Dolores y Restaurador (#272), solo en 1911, añaden 16.326: 641.619 antes de 1946 y 1.120.992 en total
    // (topes 630→645 mil y 1.110→1.125 mil).
    // La Candelaria (2.555, #243) cabía en los topes: 644.174 y 1.123.547. Las Mercedes (1.351, #244): 645.525 y 1.124.898;
    // los topes suben de 645.000 a 647.000 y de 1.125.000 a 1.127.000.
    // El Palacio Municipal (2.596, #252): 648.121 y 1.127.494; los topes suben a 650.000 y 1.130.000.
    // San Mauricio y la Santa Capilla por etapas (#253) añaden 2.412; con San Pablo (#246), 648.925 y 1.128.298 con el Palacio Municipal, 651.701 y 1.131.074; los topes suben a 660.000 y 1.140.000, con margen para #319, #318 y #322, que suman 3.057.
    // San Jacinto (#245): convento (1.400), solar de 1889 (590) y mercado (593) suman 2.583: medido 654.284 antes de 1946 y
    // 1.133.657 en total, dentro de los topes de 660.000 y 1.140.000.
    // La Universidad con su fondo completo (#254) añade 431 netos: 660.207 antes de 1946 y 1.139.720 en total;
    // los topes suben a lo medido más 2.000: 662.000 y 1.142.000.
    // El Hotel Majestic (#103) añade 394: medido 660.170 antes de 1946 y 1.139.683 en total; los topes suben a 662.000 y 1.142.000.
    // El Hotel Ávila (#372) no suma antes de 1946 y añade 75 al total.
    // Con los tres juntos (main dcd308ac fusionado en #254): medido 660.721 y 1.140.309, dentro de esos mismos topes.
    // El Mercado de San Pablo (#364) suma 118: con la Universidad (#409), el Majestic y el Ávila dentro, medido
    // 660.879 antes de 1946 y 1.140.467 en total, dentro de los topes de 662.000 y 1.142.000 que ya puso #103.
    // La fase de 1946 del Cementerio General del Sur (#250) suma 1.665 en los dos: con main en 324c5f97, que mide 660.915 y
    // 1.140.503, medido 662.580 y 1.142.168: los topes suben a 665.000 y 1.145.000 (lo medido más 2.000, redondeado hacia arriba).
    // La Plaza La República de El Paraíso (#396) suma 774 en los dos: contra el main de la refusión (630f95a3), que
    // mide 664.811 y 1.144.399 y deja 189 y 601 de margen, la rama mide 665.585 y 1.145.173, así que los topes
    // suben a 668.000 y 1.148.000 (lo medido más 2.000), los mismos que tests/unit/hitos.test.js.
    // Al refusionar la capilla de Palo Grande (#495) sobre main con la industria (#500) y el Corazón de Jesús (#494),
    // la rama mide 668.566 y 1.148.154: los topes suben a 671.000 y 1.151.000 (lo medido más 2.000, redondeado hacia arriba),
    // los mismos en tests/unit/hitos.test.js y tests/unit/hitos-palacios.test.js.
    // Las plazas del Panteón, La Pastora y La Candelaria (#386–#388) suman 2.764 en los dos: la rama mide 668.349 y
    // 1.147.937 contra 665.585 y 1.145.173 de main (2b561bf8), y los topes suben a 671.000 y 1.151.000, como en hitos.test.js.
    // Al refusionar las plazas (#501) sobre los hospitales (#498), que traen los templos (#494, #495) y la industria (#500):
    // la rama mide 671.630 y 1.151.218 y los topes suben a 674.000 y 1.154.000 (lo medido más 2.000, redondeado hacia arriba),
    // los mismos en tests/unit/hitos.test.js y tests/unit/hitos-palacios.test.js.
    // María Auxiliadora (#338) y el Santuario San José del Ávila (#343) suman 458 y 528: contra main en e8a1e41f (con las plazas del centro, #505), que mide 673.682 y 1.153.270,
    // con los dos se miden 674.668 y 1.154.256: los topes suben a 677.000 y 1.156.000 (lo medido más 2.000, redondeado hacia arriba),
    // los mismos en tests/unit/hitos.test.js y tests/unit/hitos-palacios.test.js.
    // Las plazas de #392–#394 suman 1.032, el Hipódromo y el Circo de 1889 (#365, #366) 2.734 y el paseo de El Calvario de 1889 (#436) 22.127
    // (3.161 triángulos de suelo de 16 m de lado como máximo, en prismas): contra main en e2422b76, que mide 675.388 y 1.155.677, con los tres
    // se miden 701.281 y 1.181.570: los topes suben a 704.000 y 1.184.000 (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // Los trazados de #265 y #266 (Parque Carabobo por plano, los caminos de Los Caobos y las plazas de La India), en la parte
    // `suelo` (techo y pared solo en el borde, y los caminos como una losa de tierra bajo los canteros): contra main en 7864fe7e,
    // que mide 701.607 y 1.182.060, se miden 707.751 y 1.188.204 (+6.144): los topes suben a 710.000 y 1.191.000 (lo medido más
    // 2.000, redondeado hacia arriba), en los dos archivos.
    // Las líneas de tranvía de 1911 (#274), una franja de suelo de 17,4 km en trozos de 16 m como máximo, suman 10.714: contra main
    // en 70a83da0, que mide 713.475 y 1.193.928, se miden 724.189 y 1.204.642. Tras fusionar #532 (el paseo de El Calvario pasa a
    // suelo) la rama mide 713.052 y 1.193.505; sin las siete líneas repetidas y con las diagonales de la franja ≤ 16 m (hilos de
    // CodeRabbit en #533), 712.986 y 1.193.439 (los tranvías suman 10.648): los topes quedan en 715.000 y 1.196.000 (lo medido
    // más 2.000, redondeado hacia arriba), en los dos archivos.
    // Las vías de ferrocarril fuera de los patios en 1936 (#273: Catia, El Calvario y Sabana Grande, 6,5 km de lecho) suman 6.300:
    // contra main en b59ba595, que mide 712.986 y 1.193.439, se miden 719.286 y 1.199.739; los topes suben a 722.000 y 1.202.000
    // (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // La estación Santa Rosa (#564, la planta de 1889) suma 656 sobre la de Caño Amarillo (#582): esa mide 729.683 y 1.210.136,
    // esta 730.339 y 1.210.792; el tope de antes de 1936 sube a 733.000 (lo medido más 2.000, redondeado hacia arriba) y el
    // del total queda en 1.214.000, en los dos archivos.
    // El estanque del acueducto en El Calvario (#596, cuatro contornos de agua desde 1889) suma 1.302: contra main en
    // 233198a3, que mide 732.352 y 1.212.805, se miden 733.654 y 1.214.107; los topes suben a 736.000 y 1.217.000 (lo
    // medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // La estatua de A. L. Guzmán de pie, los mesones y las jaulas de la Plaza El Venezolano desde 1936 (#639) suman 1.178:
    // contra main en fa5e07b3, que mide 734.837 y 1.215.290, se miden 736.015 y 1.216.468; los topes suben a 739.000 y
    // 1.219.000 (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    expect(construirHitos(HITOS.filter(h=>h.nace<6),coords).indices.length / 3).toBeLessThan(763_000) // Los signos de puente de la vía de Catia (#273, diez trazos de 1 m desde 1936) suman 220: contra main en f4bbff74, que mide 755.518, se miden 755.738; lo medido más 2.000 queda bajo el tope, que no cambia. Los signos de puente de la vía de El Calvario (#273, cuatro trazos de 1 m desde 1936) suman 100: contra main en 0f1bc334, que mide 755.372, se miden 755.472; lo medido más 2.000 queda bajo el tope, que no cambia. La Estación Central de 1889 (#762, cubierta, cuerpo con torre y andén de la vista de 1888) suma 266: contra main en bbc3daea, que mide 759.928, se miden 760.194; el tope, lo medido más 2.000, redondeado hacia arriba. Con la Granja Amparito (#732), el templo de La Vega (#720), el Gran Hotel (#728) y la casa n.º 29 (#734): 757.900 antes de 1946; el tope, lo medido más 2.100. // Transporte (corredores.test.js). // #691–706, nueve sedes anteriores a 1946.
    // Los cementerios Británico y Alemán de Quinta Crespo (#568) suman 1.004: contra main en 9b990e3d, que mide 726.593 y
    // 1.207.046, se miden 727.597 y 1.208.050; el tope del total sube a 1.211.000 (lo medido más 2.000, redondeado hacia arriba)
    // y el de antes de 1936 queda en 728.000, en los dos archivos.
    // Al fusionar la estación de Caño Amarillo (#563) con los cementerios (#568) en main: cada uno subió el tope del total en
    // 3.000; juntos miden 729.673 y 1.210.126 (contra 727.597 y 1.208.050 de main en 949c8646). Topes: el total, la suma de los
    // dos aumentos (1.214.000); el de antes de 1936, el de la estación (730.000), en los dos archivos.
    expect(d.indices.length / 3).toBeLessThan(1_250_000) // Los signos de puente de la vía de Catia (#273) suman 220: contra main en f4bbff74, que mide 1.242.857, se miden 1.243.077; lo medido más 2.000 queda bajo el tope, que no cambia. Los signos de puente de la vía de El Calvario (#273) suman 100: contra main en 0f1bc334, que mide 1.242.711, se miden 1.242.811; lo medido más 2.000 queda bajo el tope, que no cambia. La Estación Central de 1889 (#762) suma 266: contra main en bbc3daea, que mide 1.247.267, se miden 1.247.533; el tope, lo medido más 2.000, redondeado hacia arriba. Con La Torre (#740: 171 y 509, la-torre.test.js) se miden 1.245.919; el tope, lo medido más 2.000, redondeado hacia arriba. Transporte (corredores.test.js). // #691–706, coste completo medido y limitado en sedes.test.js.
    expect(d.rangos.length).toBe(HITOS.length)
  }, 15_000)
})
