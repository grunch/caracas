import { describe, test, expect } from 'vitest'
import { Mesh, Vector3 } from 'three'
import { HITOS, validarHitos, construirHitos, geometriaHitos, crearHitos, suprimirTechos, zonasDeSupresion } from '../../src/hitos.js'
import { PARTES, parteDe, tramosSinHuecos, azarDe } from '../../src/hitos/partes.js'
import { rectanguloPx, METRO, EJE_DAMERO } from '../../src/hitos/datos/marco.js'
import { crearMaterialHitos, LEVANTE_M } from '../../src/hitos/material.js'
import { crearLienzo, MAT, matrizDeMarco } from '../../src/hitos/lienzo.js'
import { crearCoords } from '../../src/coords.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { aplicarEntorno } from '../../src/graficos/entorno-fisico.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
import { instalarAgua } from '../../src/graficos/riberas.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

// construir todos los hitos tarda 2–4 s y con el CI o la máquina cargados pasaba los 5 s por omisión: falló
// sin cambios de por medio en #623, #624 y #629
const LARGO_MS = 30_000

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] } // public/datos/ciudad.json
const coords = crearCoords(PLANO)
const esquina = (nombre) => esquinas.find((e) => e.nombre === nombre).px
const hito = (id) => HITOS.find((h) => h.id === id)
const valido = { id: 'x', nombre: 'X', x: 100, y: 100, eje: [1, 0], nace: 1, muere: 0, fuente: 'plano', verificar: [], partes: [{ tipo: 'faroles', puntos: [[0, 0]] }] }

describe('las definiciones', () => {
  test('todas pasan la validación: ids únicos, dentro de la hoja, con fuente, épocas y partes conocidas', () => {
    expect(validarHitos(HITOS, PLANO)).toEqual([])
    expect(new Set(HITOS.map((h) => h.id)).size).toBe(HITOS.length)
  })

  test('cada hito dice de dónde sale y qué falta verificar', () => {
    for (const h of HITOS) {
      expect(h.fuente.length).toBeGreaterThan(10)
      expect(Array.isArray(h.verificar)).toBe(true)
    }
  })

  test('la Plaza Bolívar queda entre sus cuatro esquinas del plano de 1936', () => {
    const plaza = hito('plaza-bolivar')
    const cuatro = ['Principal', 'La Torre', 'Las Gradillas', 'Las Monjas'].map(esquina)
    const [cx, cy] = [0, 1].map((k) => cuatro.reduce((s, e) => s + e[k], 0) / 4)
    expect(Math.hypot(plaza.x - cx, plaza.y - cy) * METRO).toBeLessThan(15)
    // la planta entra en el cuadro de las esquinas (que están en el medio de las calles)
    const [xs, ys] = [cuatro.map((e) => e[0]), cuatro.map((e) => e[1])]
    for (const [x, y] of plaza.planta[0]) {
      expect(x).toBeGreaterThan(Math.min(...xs) - 5)
      expect(x).toBeLessThan(Math.max(...xs) + 5)
      expect(y).toBeGreaterThan(Math.min(...ys) - 5)
      expect(y).toBeLessThan(Math.max(...ys) + 5)
    }
  })

  test('el eje del damero es el de Principal a La Torre', () => {
    const [a, b] = [esquina('Principal'), esquina('La Torre')]
    const n = Math.hypot(b[0] - a[0], b[1] - a[1])
    expect(EJE_DAMERO[0]).toBeCloseTo((b[0] - a[0]) / n, 2)
    expect(EJE_DAMERO[1]).toBeCloseTo((b[1] - a[1]) / n, 2)
  })

  test('la plaza: mercado en 1772 y 1843, jardín con estatua desde 1889, nada en 1578', () => {
    const { partes, nace } = hito('plaza-bolivar')
    const vida = (capa) => partes.filter((p) => p.capa === capa).map((p) => [p.nace ?? nace, p.muere ?? 0])
    expect(nace).toBe(1)
    expect(vida('mercado')).toEqual([[1, 3]])
    expect(vida('jardin')).toEqual([[3, 0]])
    expect(vida('suelo')).toEqual([[1, 3], [3, 4], [4, 0]])
    expect(vida('arbolado')).toEqual([[3, 4], [4, 5], [5, 0]])
  })
})

describe('validarHitos', () => {
  test('acepta una definición mínima', () => {
    expect(validarHitos([valido], PLANO)).toEqual([])
  })
  test.each([
    ['id repetido', [valido, valido], /repetido/],
    ['fuera de la hoja', [{ ...valido, x: -5 }], /fuera de la hoja/],
    ['sin fuente', [{ ...valido, fuente: '' }], /sin fuente/],
    ['sin lista de verificar', [{ ...valido, verificar: undefined }], /verificar/],
    ['eje nulo', [{ ...valido, eje: [0, 0] }], /eje/],
    ['muere antes de nacer', [{ ...valido, nace: 3, muere: 2 }], /vida inválida/],
    ['época que no existe', [{ ...valido, nace: 7 }], /vida inválida/],
    ['parte desconocida', [{ ...valido, partes: [{ tipo: 'platillo' }] }], /desconocido/],
    ['parte con nombre heredado de Object', [{ ...valido, partes: [{ tipo: 'constructor' }] }], /desconocido/],
    ['parte con vida inválida', [{ ...valido, partes: [{ tipo: 'faroles', nace: 4, muere: 4 }] }], /parte 0: vida inválida/],
    ['sin partes', [{ ...valido, partes: [] }], /sin partes/],
    ['polígono fuera de la hoja', [{ ...valido, suprime: [[[0, 0], [10, 0], [10, 99999]]] }], /polígono/],
    ['sin nombre', [{ ...valido, nombre: '' }], /sin nombre/],
  ])('rechaza: %s', (_, hitos, problema) => {
    expect(validarHitos(hitos, PLANO).join('\n')).toMatch(problema)
  })
})

describe('construirHitos', () => {
  const datos = construirHitos(HITOS, coords)
  const n = datos.posiciones.length / 3

  test('una sola geometría con todos los atributos del mismo largo y sin NaN', () => {
    expect(n).toBeGreaterThan(1000)
    expect(datos.normales.length).toBe(n * 3)
    expect(datos.colores.length).toBe(n * 3)
    expect(datos.hitos.length).toBe(n * 4)
    expect(datos.vidas.length).toBe(n * 2)
    expect(datos.anclas.length).toBe(n * 4)
    expect(datos.uvs.length).toBe(n * 2)
    expect(datos.indices.length % 3).toBe(0)
    expect(Math.max(...datos.indices.slice(0, 3000))).toBeLessThan(n)
    for (const a of [datos.posiciones, datos.normales, datos.colores, datos.anclas, datos.uvs]) expect(a.every(Number.isFinite)).toBe(true)
  })

  test('presupuesto: pocos triángulos para un solo draw call', { timeout: LARGO_MS }, () => {
    // Cementerio Sur sigue el relieve con malla subdividida: +2.774 triángulos; el Puente de Hierro (estructura única de
    // 1889 a 1936, dos cauces): +8.210, medido 611.786; Constitución (4.842) y Sucre metálico (3.918): medido 620.546.
    // Santa Rosalía (2.871, en dos fases), San Juan (470) y San José (1.406), #259: +4.747, medido 625.293; el tope sube
    // de 625.000 a 630.000 (0,8 %).
    // Dolores (4.698) y Restaurador (11.628, por sus barandas y faroles), solo en 1911 (#272): +16.326, medido 641.619;
    // el tope sube de 630.000 a 645.000.
    // La Candelaria (2.555, #243) cabía en los topes: 644.174 y 1.123.547. Las Mercedes (1.351, #244): 645.525 y 1.124.898;
    // los topes suben de 645.000 a 647.000 y de 1.125.000 a 1.127.000.
    // El Palacio Municipal (2.596, #252): 648.121 y 1.127.494; los topes suben a 650.000 y 1.130.000.
    // San Mauricio (1.322) y la Santa Capilla por etapas (de 756 a 1.846), #253: +2.412; con San Pablo (988, #246), medido 648.925 y 1.128.298;
    // con el Palacio Municipal, 651.701 y 1.131.074: los topes suben a 660.000 y 1.140.000, con margen para #319, #318 y
    // #322, que suman 3.057.
    // San Jacinto (#245): convento (1.400), solar de 1889 (590) y mercado (593) suman 2.583: medido 654.284 antes de 1946 y
    // 1.133.657 en total, dentro de los topes de 660.000 y 1.140.000.
    // La Universidad con su fondo completo (#254) añade 431 netos: 660.207 antes de 1946 y 1.139.720 en total;
    // los topes suben a lo medido más 2.000: 662.000 y 1.142.000.
    // El Hotel Majestic (#103) añade 394: medido 660.170 antes de 1946 y 1.139.683 en total; los topes suben a 662.000 y 1.142.000.
    // El Hotel Ávila (#372) no suma antes de 1946 y añade 75 al total.
    // Con los tres juntos (main dcd308ac fusionado en #254): medido 660.721 y 1.140.309, dentro de esos mismos topes.
    // El Mercado de San Pablo (#364) suma 118: con la Universidad (#409), el Majestic y el Ávila dentro, medido
    // 660.879 antes de 1946 y 1.140.467 en total, dentro de los topes de 662.000 y 1.142.000 que ya puso #103.
    // La fase de 1946 del Cementerio General del Sur (#250) suma 1.665 en los dos: con main en 324c5f97 (Mercado de San Pablo,
    // Cuadra de Bolívar y Hotel Klindt dentro, que mide 660.915 y 1.140.503), medido 662.580 y 1.142.168: los topes suben a
    // 665.000 y 1.145.000 (lo medido más 2.000, redondeado hacia arriba).
    // La Plaza La República de El Paraíso (#396) suma 774 en los dos: una terraza ajardinada a ras, como la del
    // Parque Carabobo. Contra el main de la refusión (630f95a3, ya con San Felipe Neri, el Gran Templo Masónico,
    // la Capilla de Pagüita y la Escuela de Música), que mide 664.811 y 1.144.399 y deja 189 y 601 de margen,
    // la rama mide 665.585 y 1.145.173: los dos topes se pasan por los pelos y suben a 668.000 y 1.148.000
    // (lo medido más 2.000, redondeado hacia arriba).
    // Al refusionar la capilla de Palo Grande (#495) sobre main con la industria (#500) y el Corazón de Jesús (#494),
    // la rama mide 668.566 y 1.148.154: los topes suben a 671.000 y 1.151.000 (lo medido más 2.000, redondeado hacia arriba),
    // los mismos en tests/unit/hitos.test.js y tests/unit/hitos-palacios.test.js.
    // Las plazas del Panteón, La Pastora y La Candelaria (#386–#388) suman 2.764 en los dos (cuatro terrazas: la
    // Candelaria lleva una de tierra hasta 1889 y otra de jardín): contra 665.585 y 1.145.173 de main (2b561bf8),
    // la rama mide 668.349 y 1.147.937 y los topes suben a 671.000 y 1.151.000 (lo medido más 2.000, redondeado).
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
    // Los patios ferroviarios de #273 (el lecho de las vías de Caño Amarillo, el Central y Palo Grande por plano, en la parte
    // `suelo`): contra main en 97070ea8, que mide 707.531 y 1.187.984, se miden 713.475 y 1.193.928 (+5.944): los topes suben a
    // 716.000 y 1.196.000 (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // Las líneas de tranvía de 1911 (#274), una franja de suelo de 17,4 km en trozos de 16 m como máximo, suman 10.714: contra main
    // en 70a83da0, que mide 713.475 y 1.193.928, se miden 724.189 y 1.204.642. Tras fusionar #532 (el paseo de El Calvario pasa a
    // suelo) la rama mide 713.052 y 1.193.505; sin las siete líneas repetidas y con las diagonales de la franja ≤ 16 m (hilos de
    // CodeRabbit en #533), 712.986 y 1.193.439 (los tranvías suman 10.648): los topes quedan en 715.000 y 1.196.000 (lo medido
    // más 2.000, redondeado hacia arriba), en los dos archivos.
    // Las vías de ferrocarril fuera de los patios en 1936 (#273: Catia, El Calvario y Sabana Grande, 6,5 km de lecho) suman 6.300:
    // contra main en b59ba595, que mide 712.986 y 1.193.439, se miden 719.286 y 1.199.739; los topes suben a 722.000 y 1.202.000
    // (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // Las vías de ferrocarril de 1889 fuera de los patios (#273, el plano de Mestre: 1,8 km de lecho) suman 1.424: contra main
    // en 085caf43 (con el Congreso de #545), que mide 720.968 y 1.201.421, se miden 722.392 y 1.202.845; los topes suben a
    // 725.000 y 1.205.000 (lo medido más 2.000, redondeado hacia arriba), en los dos archivos.
    // Las vías de ferrocarril de 1911 fuera de los patios (#273, el plano de Razetti: 3,6 km de lecho) suman 3.123: contra main
    // en caa95703, que mide 722.392 y 1.202.845, se miden 725.515 y 1.205.968; los topes suben a 728.000 y 1.208.000 (lo medido
    // más 2.000, redondeado hacia arriba), en los dos archivos.
    // La estación de Caño Amarillo (#563, dos plantas: antes y desde 1936) suma 2.076: contra main en 59b453a9, que mide
    // 725.515 y 1.205.968, se miden 727.591 y 1.208.044; los topes suben a 730.000 y 1.211.000 (lo medido más 2.000,
    // redondeado hacia arriba), en los dos archivos.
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
    // Total medido con terrenos siguiendo el DEM: 1.080.573 entonces; con el Puente de Hierro, 1.091.159; con el cruce de Sur 7, 1.099.919;
    // con los tres templos de #259, 1.104.666; con Dolores y Restaurador, 1.120.992 (tope de 1.110.000 a 1.125.000).
    // Los cementerios Británico y Alemán de Quinta Crespo (#568) suman 1.004: contra main en 9b990e3d, que mide 726.593 y
    // 1.207.046, se miden 727.597 y 1.208.050; el tope del total sube a 1.211.000 (lo medido más 2.000, redondeado hacia arriba)
    // y el de antes de 1936 queda en 728.000, en los dos archivos.
    // Al fusionar la estación de Caño Amarillo (#563) con los cementerios (#568) en main: cada uno subió el tope del total en
    // 3.000; juntos miden 729.673 y 1.210.126 (contra 727.597 y 1.208.050 de main en 949c8646). Topes: el total, la suma de los
    // dos aumentos (1.214.000); el de antes de 1936, el de la estación (730.000), en los dos archivos.
    expect(datos.indices.length / 3).toBeLessThan(1_250_000) // Los signos de puente de la vía de Catia (#273) suman 220: contra main en f4bbff74, que mide 1.242.857, se miden 1.243.077; lo medido más 2.000 queda bajo el tope, que no cambia. Los signos de puente de la vía de El Calvario (#273) suman 100: contra main en 0f1bc334, que mide 1.242.711, se miden 1.242.811; lo medido más 2.000 queda bajo el tope, que no cambia. La Estación Central de 1889 (#762) suma 266: contra main en bbc3daea, que mide 1.247.267, se miden 1.247.533; el tope, lo medido más 2.000, redondeado hacia arriba. Con La Torre (#740: 171 y 509, la-torre.test.js) se miden 1.245.919; el tope, lo medido más 2.000, redondeado hacia arriba. Transporte (corredores.test.js). // #691–706, coste completo medido y limitado en sedes.test.js.
  })

  test('cada hito ocupa un rango de vértices y queda cerca de su lugar en el plano', { timeout: LARGO_MS }, () => {
    expect(datos.rangos.map((r) => r.id)).toEqual(HITOS.map((h) => h.id))
    for (const { id, desde, hasta } of datos.rangos) {
      const { x, z } = coords.aMundo(hito(id).x, hito(id).y)
      expect(hasta).toBeGreaterThan(desde)
      for (let i = desde; i < hasta; i += 97) {
        const datosHito=hito(id),poligonos=[...(datosHito.suprime??[]),...(datosHito.suprimePorEpoca??[]).map(f=>f.poligono),...(datosHito.plantaPorEpoca??[]).flatMap(f=>f.poligonos??[])]
        // el suelo que sigue el terreno (prismas sobreTerreno o la parte suelo, en metros del marco) puede extenderse más allá: el paseo de El Calvario (#436), Los Caobos (#265)
        const suelo=[...datosHito.partes.filter(p=>p.tipo==='prismas'&&p.sobreTerreno).flatMap(p=>p.poligonos.flat()),...datosHito.partes.filter(p=>p.tipo==='suelo').flatMap(p=>p.triangulos.flat())].map(([a,b])=>Math.hypot(a,b)+5)
        const radio=Math.max(160,...suelo,...poligonos.flat().map(([px,py])=>{const v=coords.aMundo(px,py);return Math.hypot(v.x-x,v.z-z)+5}))
        expect(Math.hypot(datos.posiciones[i * 3] - x, datos.posiciones[i * 3 + 2] - z)).toBeLessThan(radio)
        expect(datos.posiciones[i * 3 + 1]).toBeLessThan(90)
      }
    }
  })

  test('la vida de cada vértice es una de las de su hito (nace, muere)', () => {
    const { desde, hasta } = datos.rangos.find((r) => r.id === 'plaza-bolivar')
    const vidas = new Set()
    for (let i = desde; i < hasta; i++) vidas.add(`${datos.vidas[i * 2]},${datos.vidas[i * 2 + 1]}`)
    expect([...vidas].sort()).toEqual(['1,3', '3,0', '3,4', '4,0', '4,5', '5,0'])
  })

  test('el primer vértice usa el ancla del hito, su terreno o el inicio de la rasante y conserva la distancia a la plaza', () => {
    for (const { id, desde } of datos.rangos) {
      const { x, z } = coords.aMundo(hito(id).x, hito(id).y)
      // la pista del hipódromo va `sobreTerreno` (cada vértice con su cota), como los pavimentos extensos; también las huellas de 1889 (#365, #366), la del Olimpia de 1911 (#571) y los trazados de #265 y #266; las plazoletas de las avenidas (#275)
      const sigueSuelo=id.startsWith('salida-')||id.startsWith('plazoleta-')||id==='hijos-de-dios'||id==='cementerio-sur'||id==='hospital-vargas'||id==='silencio-urbanizacion'||id.startsWith('silencio-plaza-')||id==='hipodromo'||id==='hipodromo-1889'||id==='circo-puente-nuevo'||id==='calvario-paseo'||id==='parque-carabobo'||id==='los-caobos'||id==='plazas-india'||id.startsWith('patio-')||id==='tranvias-1911'||id==='tranvias-1889'||id==='tranvia-la-pastora'||id==='tranvias-dcn'||id==='lineas-ferrocarril'||id==='caminos-1889'||id==='caminos-1843'||id==='cementerio-britanico'||id==='cementerio-aleman'||id==='circo-teatro-olimpia'||id==='estanque-calvario'||id==='plaza-la-sabana'||id==='mercado-ganados'||id==='estadio-san-agustin' // #568: muros y césped sobre el terreno; #571: la huella del Olimpia
      // un puente no se ancla en su origen: su ancla es la primera de sus dos cabezas (src/hitos/rasante.js)
      const inicio = hito(id).partes[0].rasanteFrente?.desde
      const cabeza = inicio
        ? new Vector3(inicio[0],0,inicio[1]).applyMatrix4(matrizDeMarco({x,z}, hito(id).eje))
        : hito(id).cabezas ? coords.aMundo(...hito(id).cabezas[0]) : null
      expect(datos.anclas[desde * 4]).toBeCloseTo(cabeza?cabeza.x:sigueSuelo?datos.posiciones[desde*3]:x, 3)
      expect(datos.anclas[desde * 4 + 1]).toBeCloseTo(cabeza?cabeza.z:sigueSuelo?datos.posiciones[desde*3+2]:z, 3)
      expect(datos.hitos[desde * 4]).toBeCloseTo(Math.hypot(x, z), 3)
    }
  })

  test('un plano a otra escala es un error (las medidas están en metros sobre el mosaico de 0,5 m/px)', () => {
    expect(() => construirHitos(HITOS, crearCoords({ ...PLANO, metro: 1 }))).toThrow(/m\/px/)
  })

  test('una parte de tipo desconocido es un error', () => {
    expect(() => construirHitos([{ ...valido, partes: [{ tipo: 'platillo' }] }], coords)).toThrow(/desconocido/)
    expect(() => construirHitos([{ ...valido, partes: [{ tipo: 'constructor' }] }], coords)).toThrow(/desconocido/)
    expect(parteDe('toString')).toBeUndefined()
    expect(parteDe('faroles')).toBe(PARTES.faroles)
  })
})

describe('las partes', () => {
  const dibujar = (tipo, medidas) => {
    const lienzo = crearLienzo()
    PARTES[tipo](lienzo.hito({ origen: { x: 0, z: 0 } }), medidas)
    return { ...lienzo.datos(), vertices: lienzo.vertices }
  }
  const materiales = (d) => new Set([...d.hitos].filter((_, i) => i % 4 === 2))

  test('tramosSinHuecos: parte un lado dejando las entradas', () => {
    expect(tramosSinHuecos(-10, 10, [[0, 4]])).toEqual([[-10, -2], [2, 10]])
    expect(tramosSinHuecos(-10, 10)).toEqual([[-10, 10]])
    expect(tramosSinHuecos(-10, 10, [[8, 2], [-9, 2]])).toEqual([[-8, 7], [9, 10]])
    expect(tramosSinHuecos(-10, 10, [[0, 30]])).toEqual([])
  })

  test('azarDe: determinista y entre 0 y 1', () => {
    const [a, b] = [azarDe(7), azarDe(7)]
    const serie = Array.from({ length: 50 }, () => a())
    expect(serie).toEqual(Array.from({ length: 50 }, () => b()))
    expect(serie.every((x) => x >= 0 && x < 1)).toBe(true)
    expect(new Set(serie).size).toBeGreaterThan(40)
  })

  test('terraza: la losa sigue el terreno vértice a vértice y lleva su piso', () => {
    const jardin = dibujar('terraza', { ancho: 40, fondo: 40, piso: 'damero' })
    expect(materiales(jardin)).toEqual(new Set([MAT.JARDIN, MAT.SILLAR]))
    for (let i = 0; i < 20; i++) {
      expect(jardin.anclas[i * 4 + 2]).toBeCloseTo(jardin.posiciones[i * 3])
      expect(jardin.anclas[i * 4 + 3]).toBeCloseTo(jardin.posiciones[i * 3 + 2])
    }
    expect([...jardin.colores.slice(0, 3)]).toEqual([20, 20, 1])
    expect(materiales(dibujar('terraza', { ancho: 40, fondo: 40 })).has(MAT.TIERRA)).toBe(true)
    expect(() => dibujar('terraza', { ancho: 40, fondo: 40, piso: 'mármol' })).toThrow(/piso/)
  })

  test('verja perimetral: con huecos tiene menos paños que sin ellos, y no sale del perímetro', () => {
    const entera = dibujar('verjaPerimetral', { ancho: 40, fondo: 30 })
    const abierta = dibujar('verjaPerimetral', { ancho: 40, fondo: 30, huecos: { sur: [[0, 10]], este: [[0, 6]] } })
    expect(abierta.vertices).toBeLessThan(entera.vertices)
    for (let i = 0; i < entera.vertices; i++) {
      expect(Math.abs(entera.posiciones[i * 3])).toBeLessThanOrEqual(20.001)
      expect(Math.abs(entera.posiciones[i * 3 + 2])).toBeLessThanOrEqual(15.001)
    }
    // en el hueco del sur no hay reja
    for (let i = 0; i < abierta.vertices; i++) {
      const [x, z] = [abierta.posiciones[i * 3], abierta.posiciones[i * 3 + 2]]
      if (z > 14.9) expect(Math.abs(x)).toBeGreaterThanOrEqual(4.999)
    }
  })

  test('escalinatas, faroles y estatua: cada objeto se apoya en el terreno de su lugar', () => {
    const e = dibujar('escalinatas', { en: [[0, 20, 0, 1, 8]], peldaños: 5 })
    expect(Math.max(...[...e.posiciones].filter((_, i) => i % 3 === 2))).toBeCloseTo(20 + 5 * 0.36)
    expect([e.anclas[2], e.anclas[3]]).toEqual([0, 20])
    const f = dibujar('faroles', { puntos: [[5, 5], [-7, 3]] })
    const apoyos = new Set()
    for (let i = 0; i < f.vertices; i++) apoyos.add(`${f.anclas[i * 4 + 2]},${f.anclas[i * 4 + 3]}`)
    expect([...apoyos].sort()).toEqual(['-7,3', '5,5'])
    // la estatua mirando al sur (+b): las manos del caballo quedan hacia +z
    const s = dibujar('estatuaEcuestre', { mira: [0, 1] })
    let adelante = 0
    for (let i = 0; i < s.vertices; i++) if (s.posiciones[i * 3 + 1] > 8.6) adelante += s.posiciones[i * 3 + 2]
    expect(adelante).toBeGreaterThan(0)
  })

  test('galerías del mercado: rodean la plaza sin salirse y dejan el centro libre', () => {
    const g = dibujar('galeriasDeMercado', { ancho: 86, fondo: 82 })
    let cerca = Infinity
    for (let i = 0; i < g.vertices; i++) {
      const [x, z] = [Math.abs(g.posiciones[i * 3]), Math.abs(g.posiciones[i * 3 + 2])]
      expect(x).toBeLessThan(43)
      expect(z).toBeLessThan(41)
      cerca = Math.min(cerca, Math.max(x / 43, z / 41))
    }
    expect(cerca).toBeGreaterThan(0.75)
  })

  test('puestos: hileras de toldos, siempre los mismos, con el pasillo del medio libre', () => {
    const a = dibujar('puestos', { ancho: 60, fondo: 50 })
    const b = dibujar('puestos', { ancho: 60, fondo: 50 })
    expect(a.vertices).toBeGreaterThan(1000)
    expect([...a.posiciones.slice(0, 300)]).toEqual([...b.posiciones.slice(0, 300)])
    expect(materiales(a).has(MAT.LONA)).toBe(true)
    // el pasillo (6 m) queda libre de toldos enteros, no solo de sus centros
    for (let i = 0; i < a.vertices; i++) expect(Math.abs(a.posiciones[i * 3])).toBeGreaterThan(3)
    const justo = dibujar('puestos', { ancho: 10, fondo: 20, paso: 4, pasillo: 6, falta: 0 })
    for (let i = 0; i < justo.vertices; i++) expect(Math.abs(justo.posiciones[i * 3])).toBeGreaterThan(3)
    expect(() => dibujar('puestos', { ancho: 60, fondo: 50, paso: 0 })).toThrow(/paso/)
  })
})

describe('rectanguloPx', () => {
  test('pasa de metros del marco a píxeles del plano, con el giro del eje', () => {
    expect(rectanguloPx({ x: 100, y: 200, eje: [1, 0] }, 10, 4)).toEqual([[90, 196], [110, 196], [110, 204], [90, 204]])
    const girado = rectanguloPx({ x: 100, y: 200, eje: [0, 3] }, 10, 4, 5, 0)
    expect(girado.map(([x, y]) => [Math.round(x), Math.round(y)])).toEqual([[104, 200], [104, 220], [96, 220], [96, 200]])
  })
})

describe('la malla', () => {
  const { U } = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })

  test('crearHitos arma una Mesh "hitos" con sus atributos y comparte los uniforms de la ciudad', { timeout: LARGO_MS }, () => {
    const malla = crearHitos({ coords, U })
    expect(malla).toBeInstanceOf(Mesh)
    expect(malla.name).toBe('hitos')
    expect(malla.frustumCulled).toBe(false)
    for (const a of ['position', 'normal', 'aColor', 'aHito', 'aVida', 'aAncla', 'aUv']) expect(malla.geometry.attributes[a]).toBeDefined()
    expect(malla.geometry.attributes.aAncla.itemSize).toBe(4)
    for (const k of ['uOla', 'uColor', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca', 'tRelieve', 'uExageracion']) expect(malla.material.uniforms[k]).toBe(U[k])
    expect(malla.userData.rangos.map((r) => r.id)).toEqual(HITOS.map((h) => h.id))
  }, 15000) // Ensambla también los siete bloques; CI comparte CPU entre suites.

  test('definiciones inválidas: no arma la malla y dice por qué', () => {
    expect(() => crearHitos({ hitos: [{ ...valido, fuente: '' }], coords, U })).toThrow(/sin fuente/)
  })

  test('geometriaHitos: esfera envolvente calculada', () => {
    const g = geometriaHitos(construirHitos([valido], coords))
    expect(g.boundingSphere.radius).toBeGreaterThan(0)
  })

  test('el hito va apenas sobre su piso: el suelo de una terraza, al ras, no parpadea con sus patios (z-fighting)', () => {
    expect(LEVANTE_M).toBeGreaterThan(0.05); expect(LEVANTE_M).toBeLessThan(0.3)
    expect(crearMaterialHitos({ U }).vertexShader).toContain(`float y = piso + ${LEVANTE_M.toFixed(2)} + position.y * sube * vExiste;`)
    // los pies bajan al mismo suelo que la ciudad: con sus terrazas
    expect(crearMaterialHitos({ U }).uniforms.uTerrazaMedida).toBe(U.uTerrazaMedida)
  })

  test('el material: los dos shaders usan lo que comparten y cada material tiene su rama', () => {
    const m = crearMaterialHitos({ U })
    expect(m.vertexShader).toContain('vivoEn(aVida, epocaAqui(aHito.x))')
    // anclado en una terraza, cada vértice sobre su plano (src/relieve.js); si no, el más alto de su ancla y su apoyo
    expect(m.vertexShader).toContain('float piso = pisoDeHito(aAncla.xy, aAncla.zw, position.xz);')
    expect(m.uniforms.uTerrazaPendiente).toBe(U.uTerrazaPendiente)
    // El visor clásico conserva los materiales originales. Las ramas del
    // pavimento, las palmeras y el agua llegan con las capas de la visita.
    for (const v of Object.values(MAT)) {
      if (v > 0 && v <= MAT.SILLAR) expect(m.fragmentShader).toContain(`es(${v.toFixed(1)})`)
    }
    const ciudad = crearMaterialCiudad({ plano: PLANO, metro: PLANO.metro, mapa: null })
    const entorno = instalarPavimentos(ciudad)
    instalarAgua(ciudad, entorno, new URLSearchParams('quieto'), () => {})
    entorno.hitos(m)
    // La visita base no descarga reflejos de los listones.
    // Mantener la guardia para los materiales anteriores e instalar las capas
    // que emiten las ramas restantes, igual que en el visor a pie.
    for (const v of Object.values(MAT)) {
      if (v > 0 && v <= MAT.CESPED) expect(m.fragmentShader).toContain(`es(${v.toFixed(1)})`)
    }
    aplicarEntorno(ciudad, { mipmaps: new Array(6) })
    const completo = crearMaterialHitos({ U: ciudad.U })
    entorno.hitos(completo)
    for (const [nombre, v] of Object.entries(MAT)) {
      if (v > 0) expect(completo.fragmentShader, nombre).toContain(`es(${v.toFixed(1)})`)
    }
    completo.dispose()
    expect(() => crearMaterialHitos({ U: {} })).toThrow(/uniforms/)
  })
})

describe('la supresión de las casas genéricas', () => {
  test('un techo en medio de la Plaza Bolívar no vive mientras la plaza es hito (desde 1772)', () => {
    const plaza = hito('plaza-bolivar')
    const casa = rectanguloPx(plaza, 10, 10).flat()
    const lejos = rectanguloPx({ ...plaza, x: plaza.x + 2000 }, 10, 10).flat()
    const vida = suprimirTechos({
      vertices: new Float32Array([...casa, ...lejos]), techos: new Uint32Array([0, 4, 1, 0, 4, 4, 1, 0]), vida: new Uint32Array([0, 0]),
    }, zonasDeSupresion(HITOS))
    expect([...vida]).toEqual([0 + 8 * 1, 0]) // vivía desde 1578: muere al nacer el hito, en 1772
  })
})
